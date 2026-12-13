const assert = require('node:assert/strict');
const { test } = require('node:test');
const { once } = require('node:events');
const { validateSchema } = require('graphql');
const schema = require('../schema/schema');
const app = require('../server');

test('GraphQL schema is valid', () => {
    assert.deepEqual(validateSchema(schema), []);
});

test('GraphQL HTTP endpoint executes a query and rejects invalid fields', async () => {
    const server = app.listen(0, '127.0.0.1');
    try {
        await once(server, 'listening');
        const url = 'http://127.0.0.1:' + server.address().port + '/graphql';
        const query = async (source) => {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/graphql-response+json'
                },
                body: JSON.stringify({ query: source })
            });
            return { status: response.status, body: await response.json() };
        };
        const valid = await query('{ __typename }');
        assert.equal(valid.status, 200);
        assert.deepEqual(valid.body.data, { __typename: 'RootQueryType' });
        const invalid = await query('{ nonexistentField }');
        assert.ok(Array.isArray(invalid.body.errors));
        assert.ok(invalid.body.errors.length > 0);
    } finally {
        server.closeAllConnections();
        await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
    }
});
