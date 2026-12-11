import crypto from "node:crypto";
import { nanoid } from "nanoid";
import { generateSecret, generateURI, verify } from "otplib";
import QRCode from "qrcode";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  Role,
  UpdateProfileInput,
} from "@repo/shared";
import { env } from "@/config/env";
import { PasswordResetTokenModel, SessionModel, StudentModel, UserModel } from "@/models";
import { AppError } from "@/utils/api-error";
import { sendResetPasswordEmail } from "./email.service";
import {
  hashPassword,
  signAccessToken,
  signRefreshToken,
  signTwoFactorTempToken,
  verifyPassword,
  verifyRefreshToken,
  verifyTwoFactorTempToken,
} from "@/utils/crypto";

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function issueTokens(
  user: { id: string; email: string; name: string; role: Role },
  meta?: { userAgent?: string; ip?: string }
) {
  const jti = nanoid(16);
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    jti,
  };

  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(payload),
    signRefreshToken(payload),
  ]);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await SessionModel.create({
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    userAgent: meta?.userAgent ?? "",
    ip: meta?.ip ?? "",
    expiresAt,
  });

  return { accessToken, refreshToken };
}

export const authService = {
  async login(input: LoginInput, meta?: { userAgent?: string; ip?: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() }).select(
      "+passwordHash"
    );

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw AppError.unauthorized("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }

    if (!user.isActive) {
      throw AppError.forbidden("هذا الحساب موقوف حالياً، يرجى التواصل مع الإدارة");
    }

    if (user.twoFactorEnabled) {
      const tempToken = await signTwoFactorTempToken(user.id);
      return {
        requiresTwoFactor: true as const,
        tempToken,
      };
    }

    const tokens = await issueTokens(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      meta
    );

    const userJson = user.toJSON();
    delete (userJson as Record<string, unknown>).passwordHash;

    return { requiresTwoFactor: false as const, user: userJson, ...tokens };
  },

  async verifyTwoFactorLogin(
    tempToken: string,
    code: string,
    meta?: { userAgent?: string; ip?: string }
  ) {
    let decoded;
    try {
      decoded = await verifyTwoFactorTempToken(tempToken);
    } catch {
      throw AppError.unauthorized("انتهت صلاحية جلسة التحقق الثنائي، أعد تسجيل الدخول");
    }

    const user = await UserModel.findById(decoded.sub).select("+twoFactorSecret");
    if (!user || !user.isActive || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw AppError.unauthorized("المصادقة الثنائية غير مفعلة لهذا الحساب");
    }

    const verification = await verify({
      secret: user.twoFactorSecret,
      token: code.trim(),
      epochTolerance: 30,
    });
    if (!verification.valid) {
      throw AppError.unauthorized("رمز التحقق الثنائي غير صحيح أو منتهي");
    }

    const tokens = await issueTokens(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      meta
    );

    const userJson = user.toJSON();
    delete (userJson as Record<string, unknown>).twoFactorSecret;

    return { user: userJson, ...tokens };
  },

  async setupTwoFactor(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw AppError.notFound("المستخدم غير موجود");
    }

    const secret = generateSecret();
    user.twoFactorSecret = secret;
    user.twoFactorEnabled = false;
    await user.save();

    const otpauthUri = generateURI({
      issuer: "CloudSoft Pro",
      label: user.email,
      secret,
    });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri);

    return { secret, otpauthUri, qrCodeDataUrl };
  },

  async verifyTwoFactorSetup(userId: string, code: string) {
    const user = await UserModel.findById(userId).select("+twoFactorSecret");
    if (!user || !user.twoFactorSecret) {
      throw AppError.badRequest("يرجى بدء إعداد المصادقة الثنائية أولاً");
    }

    const verification = await verify({
      secret: user.twoFactorSecret,
      token: code.trim(),
      epochTolerance: 30,
    });
    if (!verification.valid) {
      throw AppError.badRequest("رمز التحقق المدخل غير صحيح");
    }

    user.twoFactorEnabled = true;
    await user.save();

    return { twoFactorEnabled: true };
  },

  async disableTwoFactor(userId: string, password: string) {
    const user = await UserModel.findById(userId).select("+passwordHash +twoFactorSecret");
    if (!user) {
      throw AppError.notFound("المستخدم غير موجود");
    }
    const matches = await verifyPassword(password, user.passwordHash);
    if (!matches) {
      throw AppError.badRequest("كلمة المرور غير صحيحة");
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = "";
    await user.save();

    return { twoFactorEnabled: false };
  },

  async register(input: RegisterInput, meta?: { userAgent?: string; ip?: string }) {
    const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw AppError.conflict("البريد الإلكتروني مسجل مسبقاً");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await UserModel.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role,
      avatar: input.avatar || "/images/avatar.png",
    });

    if (input.role === "student") {
      const existingStudent = await StudentModel.findOne({
        email: input.email.toLowerCase(),
      });
      if (!existingStudent) {
        await StudentModel.create({
          studentCode: `STD-${Math.floor(1000 + Math.random() * 9000)}`,
          name: input.name,
          email: input.email.toLowerCase(),
          phone: "0500000000",
          courseName: "",
          status: "active",
          avatar: input.avatar || "/images/avatar.png",
          notes: "حساب طالب مسجل ذاتياً من البوابة",
          totalPaid: 0,
        });
      }
    }

    const tokens = await issueTokens(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      meta
    );

    return { user: user.toJSON(), ...tokens };
  },

  async refresh(refreshToken: string, meta?: { userAgent?: string; ip?: string }) {
    if (!refreshToken) {
      throw AppError.unauthorized("رمز التحديث مفقود");
    }

    let decoded;
    try {
      decoded = await verifyRefreshToken(refreshToken);
    } catch {
      throw AppError.unauthorized("رمز التحديث غير صالح أو منتهي الصلاحية");
    }

    const tokenHash = hashToken(refreshToken);
    const existingSession = await SessionModel.findOneAndDelete({ tokenHash });
    if (!existingSession) {
      throw AppError.unauthorized("الجلسة غير موجودة أو تم إلغاؤها");
    }

    const user = await UserModel.findById(decoded.sub);
    if (!user || !user.isActive) {
      throw AppError.unauthorized("المستخدم غير موجود أو موقوف");
    }

    const tokens = await issueTokens(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      meta
    );

    return { user: user.toJSON(), ...tokens };
  },

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await SessionModel.deleteOne({ tokenHash: hashToken(refreshToken) });
    }
  },

  async getMe(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw AppError.notFound("المستخدم غير موجود");
    }
    return user.toJSON();
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await UserModel.findByIdAndUpdate(
      userId,
      {
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone ?? "",
        ...(input.avatar ? { avatar: input.avatar } : {}),
      },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw AppError.notFound("المستخدم غير موجود");
    }
    return user.toJSON();
  },

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await UserModel.findById(userId).select("+passwordHash");
    if (!user) {
      throw AppError.notFound("المستخدم غير موجود");
    }
    const matches = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw AppError.badRequest("كلمة المرور الحالية غير صحيحة");
    }
    user.passwordHash = await hashPassword(input.newPassword);
    await user.save();
    await SessionModel.deleteMany({ userId: user.id });
  },

  async forgotPassword(email: string, originUrl?: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findOne({ email: normalizedEmail });

    // Always respond cleanly without leaking whether an account exists
    if (!user) {
      return { sent: true };
    }

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await PasswordResetTokenModel.deleteMany({ email: normalizedEmail });
    await PasswordResetTokenModel.create({
      email: normalizedEmail,
      tokenHash,
      expiresAt,
    });

    const baseUrl = originUrl || env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${baseUrl.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

    const emailResult = await sendResetPasswordEmail({
      to: normalizedEmail,
      userName: user.name,
      resetLink,
    });

    return {
      sent: true,
      ...(!emailResult.sent ? { demoResetToken: rawToken } : {}),
    };
  },

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token.trim());
    const resetRecord = await PasswordResetTokenModel.findOneAndDelete({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      throw AppError.badRequest("رابط الاستعادة غير صالح أو منتهي الصلاحية");
    }

    const user = await UserModel.findOne({ email: resetRecord.email }).select(
      "+passwordHash"
    );
    if (!user) {
      throw AppError.notFound("الحساب غير موجود");
    }

    user.passwordHash = await hashPassword(newPassword);
    await user.save();
    await SessionModel.deleteMany({ userId: user.id });

    return { reset: true };
  },
};
