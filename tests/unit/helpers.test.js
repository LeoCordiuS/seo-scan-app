const { isValidUrl, normalizeUrl, truncateText, isEmpty, formatError } = require("../../utils/helpers");

describe("Helpers Utility", () => {
    describe("isValidUrl", () => {
        test("should return true for valid URLs", () => {
            expect(isValidUrl("https://example.com")).toBe(true);
            expect(isValidUrl("http://example.com")).toBe(true);
            expect(isValidUrl("example.com")).toBe(true);
            expect(isValidUrl("www.example.com")).toBe(true);
        });

        test("should return false for invalid URLs", () => {
            expect(isValidUrl("invalid")).toBe(false);
            expect(isValidUrl("http://")).toBe(false);
            expect(isValidUrl("")).toBe(false);
            expect(isValidUrl(null)).toBe(false);
        });
    });

    describe("normalizeUrl", () => {
        test("should add protocol if missing", () => {
            expect(normalizeUrl("example.com")).toBe("https://example.com");
        });

        test("should not change valid protocol", () => {
            expect(normalizeUrl("http://example.com")).toBe("http://example.com");
            expect(normalizeUrl("https://example.com")).toBe("https://example.com");
        });
    });

    describe("truncateText", () => {
        test("should truncate text correctly", () => {
            expect(truncateText("Hello World", 5)).toBe("Hello...");
        });

        test("should not truncate if text is shorter than limit", () => {
            expect(truncateText("Hello", 10)).toBe("Hello");
        });

        test("should handle empty or null text", () => {
            expect(truncateText("", 10)).toBe("");
            expect(truncateText(null, 10)).toBe(null);
        });
    });

    describe("isEmpty", () => {
        test("should return true for empty values", () => {
            expect(isEmpty(null)).toBe(true);
            expect(isEmpty(undefined)).toBe(true);
            expect(isEmpty("")).toBe(true);
        });

        test("should return false for non-empty values", () => {
            expect(isEmpty("Hello")).toBe(false);
            expect(isEmpty(0)).toBe(false);
            expect(isEmpty(false)).toBe(false);
        });
    });

    describe("formatError", () => {
        test("should format known errors", () => {
            const error = { code: "ENOTFOUND" };
            const formatted = formatError(error);
            expect(formatted.statusCode).toBe(404);
            expect(formatted.message).toContain("Domain not found");
        });

        test("should format unknown errors", () => {
            const error = { message: "Something went wrong" };
            const formatted = formatError(error);
            expect(formatted.statusCode).toBe(500);
            expect(formatted.message).toBe("An unknown error occurred");
        });
    });
});
