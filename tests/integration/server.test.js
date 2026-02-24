const request = require("supertest");
const app = require("../../server");
const axios = require("axios");

jest.mock("axios");

describe("Server Integration", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/health", () => {
        test("should return 200 OK", async () => {
            const res = await request(app).get("/api/health");
            expect(res.statusCode).toBe(200);
            expect(res.body.status).toBe("OK");
        });
    });

    describe("GET /api/seo-data", () => {
        test("should return 400 if URL is missing", async () => {
            const res = await request(app).get("/api/seo-data");
            expect(res.statusCode).toBe(400);
            expect(res.body.error).toBe("URL is required");
        });

        test("should return 400 if URL is invalid", async () => {
            const res = await request(app).get("/api/seo-data?url=invalid");
            expect(res.statusCode).toBe(400);
            expect(res.body.error).toBeTruthy();
        });

        test("should return 200 and SEO data for valid URL", async () => {
            const mockHtml = `<html><head><title>Test</title></head><body></body></html>`;
            axios.get.mockResolvedValue({ data: mockHtml });

            const res = await request(app).get("/api/seo-data?url=example.com");
            expect(res.statusCode).toBe(200);
            expect(res.body.title).toBe("Test");
        });

        test("should handle errors from axios", async () => {
            axios.get.mockRejectedValue({
                code: "ENOTFOUND",
                message: "getaddrinfo ENOTFOUND non-existent-domain.com",
            });

            const res = await request(app).get("/api/seo-data?url=non-existent-domain.com");
            expect(res.statusCode).toBe(404);
            expect(res.body.error).toBe("Domain not found. Please check the URL.");
        });
    });
});
