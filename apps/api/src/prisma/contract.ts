import {
  defineContract,
  now,
  postgres18,
  postgresDriver,
} from "@prisma/orm-postgres/contract-builder";

export const contract = defineContract(
  { requiredCapabilities: [...postgres18, ...postgresDriver] },
  ({ field, model, gen, type }) => ({
    models: {
      Entry: model("Entry", {
        fields: {
          id: field.column(type.Uuid()).id().onCreate(gen.uuid(7)),
          name: field.column(type.String()),
          message: field.column(type.String()),
          createdAt: field.column(type.DateTime()).default(now()).onCreate(gen.now()),
        },
      }),
    },
  }),
);
