const { GoogleGenerativeAI } = require('@google/generative-ai');
const keys = require('../config/keys');

const MAX_QUERY_LENGTH = 2000;

// Lazily create the model so the server starts without a key; the chat
// endpoint then reports 503 instead of crashing. Model is configurable via
// GEMINI_MODEL (default in config/keys.js).
let model;
const getModel = () => {
    if (!keys.gemini.apiKey) return null;
    if (!model) {
        const genAI = new GoogleGenerativeAI(keys.gemini.apiKey);
        model = genAI.getGenerativeModel({
            model: keys.gemini.model,
            systemInstruction: VEHICLE_CONTEXT
        });
    }
    return model;
};

// Context for vehicle-related queries
const VEHICLE_CONTEXT = `
You are an AI assistant for a car dealership website. You can help users with:
- Vehicle information and specifications
- Booking test drives
- General inquiries about cars and services
- Pricing and financing options
- Maintenance and service information
Please provide accurate, helpful responses based on general automotive knowledge.
`;

// Handle user queries
const handleQuery = async (req, res) => {
    try {
        const query = typeof req.body.query === 'string' ? req.body.query.trim() : '';
        if (!query) {
            return res.status(400).json({ success: false, message: 'Please enter a question' });
        }
        if (query.length > MAX_QUERY_LENGTH) {
            return res.status(400).json({
                success: false,
                message: `Questions are limited to ${MAX_QUERY_LENGTH} characters`
            });
        }

        const aiModel = getModel();
        if (!aiModel) {
            return res.status(503).json({
                success: false,
                message: 'The AI assistant is not configured on this server'
            });
        }

        // The dealership context is passed as a system instruction, so it is
        // kept separate from (and takes precedence over) the user's text.
        const result = await aiModel.generateContent(query);
        const text = result.response.text();

        res.json({
            success: true,
            message: text
        });
    } catch (error) {
        console.error('Error in Gemini query:', error);
        res.status(500).json({
            success: false,
            message: 'The AI assistant could not answer right now. Please try again.'
        });
    }
};

// Get model capabilities
const getCapabilities = async (req, res) => {
    try {
        const capabilities = {
            features: [
                'Vehicle information and specifications lookup',
                'Test drive booking assistance',
                'Pricing and financing information',
                'Maintenance and service guidance',
                'General automotive knowledge',
                'Real-time query responses'
            ],
            limitations: [
                'Cannot process real-time inventory updates',
                'Cannot make actual bookings or purchases',
                'Cannot access user-specific data',
                'Limited to text-based responses'
            ]
        };

        res.json({
            success: true,
            capabilities
        });
    } catch (error) {
        console.error('Error fetching capabilities:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching capabilities'
        });
    }
};

module.exports = {
    handleQuery,
    getCapabilities
}; 