const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const schema = require('./schema/schema');

const app = express();

app.all('/graphql', createHandler({ schema }));

if (require.main === module) {
    app.listen(4000, '127.0.0.1', () => {
        console.log('GraphQL API listening on http://127.0.0.1:4000/graphql');
    });
}

module.exports = app;
