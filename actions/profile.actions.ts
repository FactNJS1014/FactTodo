'use server';

import { profileSchema, ProfileInput } from '@/lib/validations/profile.schema';

export async function validateProfileData(data: ProfileInput) {
  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return { success: true, data: parsed.data };
}
