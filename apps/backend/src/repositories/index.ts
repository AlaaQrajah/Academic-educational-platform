import {
  AuditLogModel,
  BookModel,
  CategoryModel,
  CourseModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  StudentModel,
  TeacherModel,
  type IAuditLog,
  type IBook,
  type ICategory,
  type ICourse,
  type INotification,
  type IOrder,
  type IProduct,
  type IStudent,
  type ITeacher,
} from "@/models";
import { BaseRepository, buildSearchFilter } from "./base.repository";

export { BaseRepository, buildSearchFilter };

export const studentRepository = new BaseRepository<IStudent>(StudentModel);
export const teacherRepository = new BaseRepository<ITeacher>(TeacherModel);
export const courseRepository = new BaseRepository<ICourse>(CourseModel);
export const bookRepository = new BaseRepository<IBook>(BookModel);
export const productRepository = new BaseRepository<IProduct>(ProductModel);
export const categoryRepository = new BaseRepository<ICategory>(CategoryModel);
export const orderRepository = new BaseRepository<IOrder>(OrderModel);
export const notificationRepository = new BaseRepository<INotification>(NotificationModel);
export const auditLogRepository = new BaseRepository<IAuditLog>(AuditLogModel);
