export type DeleteAccountState = { message?: string };

export const IDLE: DeleteAccountState = {};

export const CONFIRM_FIRST = "Tick the box to confirm that you want to delete your account.";
export const NOT_DELETED = "Your account could not be deleted. Nothing was removed. Try again.";
