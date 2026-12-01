export const SERVICE_CENTRE_PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,64}$/;

export const SERVICE_CENTRE_PASSWORD_HELP =
  "Use 8–64 characters with at least one letter and one number. Only letters and numbers are allowed.";

export const isValidServiceCentrePassword = (password: string): boolean =>
  SERVICE_CENTRE_PASSWORD_PATTERN.test(password);
