import type { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import mongooseLeanVirtuals from "mongoose-lean-virtuals";

export function applyBasePlugins(schema: Schema) {
  schema.plugin(mongoosePaginate);
  schema.plugin(mongooseLeanVirtuals);

  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      const obj = ret as Record<string, unknown>;
      if (obj._id !== undefined) {
        obj.id = String(obj._id);
        delete obj._id;
      }
      return obj;
    },
  });

  schema.set("toObject", {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      const obj = ret as Record<string, unknown>;
      if (obj._id !== undefined) {
        obj.id = String(obj._id);
        delete obj._id;
      }
      return obj;
    },
  });
}
