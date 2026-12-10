// Test fixture only: this sentence is never shown in the app.
export const FIXTURE_SUCCESS_MESSAGE = "Your enquiry has been logged and a counsellor is assigned.";

describe("ContactSection", () => {
  it("uses the fixture message in tests", () => {
    expect(FIXTURE_SUCCESS_MESSAGE).toContain("enquiry");
  });
});
