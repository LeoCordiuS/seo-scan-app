const cheerio = require("cheerio");
const { extractSeoData } = require("../../utils/seoExtractor");

describe("SEO Extractor", () => {
    const html = `
        <html>
            <head>
                <title>Test Page</title>
                <meta name="description" content="This is a test description">
                <link rel="canonical" href="https://example.com/test">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <meta property="og:title" content="OG Title">
                <meta property="og:description" content="OG Description">
                <meta property="og:image" content="https://example.com/og.jpg">
                <meta name="twitter:card" content="summary">
                <meta name="twitter:title" content="Twitter Title">
                <meta name="twitter:description" content="Twitter Description">
                <meta name="twitter:image" content="https://example.com/twitter.jpg">
                <link rel="icon" href="/favicon.ico">
            </head>
            <body>
                <h1>Main Heading</h1>
                <h2>Sub Heading 1</h2>
                <h2>Sub Heading 2</h2>
                <img src="img1.jpg" alt="Image 1">
                <img src="img2.jpg" alt="">
                <img src="img3.jpg">
            </body>
        </html>
    `;
    const $ = cheerio.load(html);
    const baseUrl = "https://example.com";

    test("should extract basic SEO data", () => {
        const data = extractSeoData($, baseUrl);
        expect(data.title).toBe("Test Page");
        expect(data.description).toBe("This is a test description");
        expect(data.canonical).toBe("https://example.com/test");
        expect(data.viewport).toBe("width=device-width, initial-scale=1");
    });

    test("should extract Open Graph data", () => {
        const data = extractSeoData($, baseUrl);
        expect(data.ogTitle).toBe("OG Title");
        expect(data.ogDescription).toBe("OG Description");
        expect(data.ogImage).toBe("https://example.com/og.jpg");
    });

    test("should extract Twitter Card data", () => {
        const data = extractSeoData($, baseUrl);
        expect(data.twitterCard).toBe("summary");
        expect(data.twitterTitle).toBe("Twitter Title");
        expect(data.twitterDescription).toBe("Twitter Description");
        expect(data.twitterImage).toBe("https://example.com/twitter.jpg");
    });

    test("should extract content stats", () => {
        const data = extractSeoData($, baseUrl);
        expect(data.h1).toBe(1);
        expect(data.h2).toBe(2);
        expect(data.alt_tags.with_alt).toBe(1);
        expect(data.alt_tags.without_alt).toBe(2); // One empty alt, one missing alt
    });

    test("should extract favicon", () => {
        const data = extractSeoData($, baseUrl);
        expect(data.favicon).toBe("https://example.com/favicon.ico");
    });
});
