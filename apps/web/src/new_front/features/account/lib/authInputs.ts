import { loginSchema, registrationSchema } from "@ft/contracts";
import type { AuthMode } from "../../../server";
import type { AuthFields, AuthInput } from "../account.types";

// Checks the form with the schema the server uses, and returns null when it fails.
export function parseAuthInput(mode: AuthMode, fields: AuthFields): AuthInput | null {
  if (mode === "register") {
    const result = registrationSchema.safeParse(fields);
    return result.success ? result.data : null;
  }
  const result = loginSchema.safeParse({ email: fields.email, password: fields.password });
  return result.success ? result.data : null;
}
