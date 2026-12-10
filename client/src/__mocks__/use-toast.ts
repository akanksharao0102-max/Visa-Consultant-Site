// Jest mock only: these strings are never shown in the app.
export const mockToastMessage = "Application received, reference number sent by SMS.";
export const useToast = () => ({ toast: jest.fn() });
