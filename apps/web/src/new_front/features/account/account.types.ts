import type { AvatarId, LoginInput, RegistrationInput } from "@ft/contracts";
import type { AuthMode } from "../../server";

export type AuthFields = {
  email: string;
  username: string;
  password: string;
};

export type AuthInput = LoginInput | RegistrationInput;

export type Auth = {
  isSubmitting: boolean;
  errorCode: string | null;
  submit: (mode: AuthMode, input: AuthInput) => void;
};

export type Profile = {
  isBusy: boolean;
  errorCode: string | null;
  chooseAvatar: (avatarId: AvatarId) => void;
  logOut: () => void;
};
