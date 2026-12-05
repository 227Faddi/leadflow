import type { CreateLeadInput, Status } from "@leadflow/shared";
import type { z } from "zod";
import type {
  editProfileFormSchema,
  signupFormSchema,
} from "../utils/formValidation";

export type Token = string | undefined;

export type SignupFormData = z.output<typeof signupFormSchema>;

export type EditProfile = z.output<typeof editProfileFormSchema>;

export type IndustryChart = {
  industry: string;
  value: number;
};

export type StatusChart = {
  status: string;
  value: number;
};

export type User = {
  id: string;
  username: string;
  email: string;
  profileImg: string;
};

export type Lead = CreateLeadInput & {
  id: string;
  status: Status;
};
