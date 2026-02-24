const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");
const rateLimit = require("express-rate-limit");
const NodeCache = require("node-cache");

const { REQUEST_CONFIG, ERROR_MESSAGES } = require("./config/constants");
const { normalizeUrl, formatError, isValidUrl } = require("./utils/helpers");
const { extractSeoData } = require("./utils/seoExtractor");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize cache (5 minutes TTL)
const seoCache = new NodeCache({ stdTTL: 300 });

// Rate Limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per windowMs
    message: { error: "Too many requests from this IP, please try again later." },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Middleware
app.use(express.static("public"));
app.use(express.json());

// Apply rate limiting to API routes
app.use("/api/", apiLimiter);

// SEO Analysis endpoint
app.get("/api/seo-data", async (req, res) => {
    let { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: ERROR_MESSAGES.URL_REQUIRED });
    }

    // Input Validation
    if (!isValidUrl(url)) {
        return res.status(400).json({ error: ERROR_MESSAGES.INVALID_URL || "Invalid URL provided" });
    }

    // Normalize URL
    url = normalizeUrl(url);

    // Check Cache
    const cachedData = seoCache.get(url);
    if (cachedData) {
        return res.json(cachedData);
    }

    try {
        const response = await axios.get(url, {
            timeout: REQUEST_CONFIG.TIMEOUT,
            headers: {
                "User-Agent": REQUEST_CONFIG.USER_AGENT,
            },
        });

        const $ = cheerio.load(response.data);
        const seoData = extractSeoData($, url);

        // Store in Cache
        seoCache.set(url, seoData);

        res.json(seoData);
    } catch (error) {
        console.error("Error fetching URL:", error.message);

        const { message, statusCode } = formatError(error);
        res.status(statusCode).json({ error: message });
    }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Start server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 SEO Scan App is running on http://localhost:${PORT}`);
    });
}

module.exports = app;
