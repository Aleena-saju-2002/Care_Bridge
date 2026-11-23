// Remembers the email that is waiting for an OTP, so the OTP page does not ask for it again.
// sessionStorage survives a page refresh and is cleared when the tab is closed.
const KEY = 'cb_pending_email';

export const savePendingEmail = (email: string): void => {
  sessionStorage.setItem(KEY, email);
};

export const getPendingEmail = (): string => sessionStorage.getItem(KEY) ?? '';

export const clearPendingEmail = (): void => {
  sessionStorage.removeItem(KEY);
};