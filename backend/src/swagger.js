const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'okDriver Fleet Monitor API',
            version: '1.0.0',
            description:
                'RESTful API for ingesting driver events and managing trips in the okDriver live fleet monitoring system.',
            contact: {
                name: 'okDriver Engineering',
                email: 'experts@okdriver.in',
            },
        },
        servers: [
            {
                url: 'http://localhost:3001',
                description: 'Local development server',
            },
        ],
        tags: [
            { name: 'Events', description: 'Driver event ingestion endpoints' },
            { name: 'Trips', description: 'Trip management endpoints' },
            { name: 'Dashboard', description: 'Aggregated dashboard data' },
        ],
    },
    apis: ['./src/routes/*.js', './src/server.js'],
};

module.exports = swaggerJsdoc(options);
