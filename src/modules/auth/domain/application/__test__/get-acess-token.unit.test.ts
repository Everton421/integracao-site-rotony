import assert from 'node:assert';
import { mock, test } from 'node:test';

import axios from 'axios';

import { DateService } from '../../../../../shared/utils/date-service.ts';
import { Auth } from '../entity/auth.ts';
import { type IAuthRepository } from '../ports/IAuthRepository.ts';
import { type AuthProps } from '../types/AuthType.ts';
import { GetAcessToken } from '../use-cases/get-access-token.ts';

const dateService = new DateService();

type TestHooks = {
    after: (fn: () => void | Promise<void>) => void;
};

class FakeAuthRepository implements IAuthRepository {
    private rows: Auth[] = [];
    public upInsertCalls = 0;

    constructor(expiresAt?: Date | string) {
        if (expiresAt === undefined) return;

        const props: AuthProps = {
            id: 1,
            token: 'token-salvo',
            token_type: 'Bearer',
            expires_in: 3600,
            expires_at: expiresAt instanceof Date ? dateService.formatarDataHora(expiresAt) : expiresAt,
            updated_at: dateService.formatarDataHora(new Date()),
        };

        this.rows = [new Auth(props)];
    }

    async getAcessTokenById(): Promise<Auth[]> {
        return this.rows;
    }

    async partialUpdate(): Promise<number> {
        return 0;
    }

    async insert(): Promise<number> {
        return 0;
    }

    async upInsert(): Promise<number> {
        this.upInsertCalls++;
        return 0;
    }
}

function mockApi(t: TestHooks) {
    const api = mock.method(axios, 'post', async () => ({
        data: {
            access_token: 'token-novo',
            token_type: 'Bearer',
            expires_in: 3600,
        },
    }));

    t.after(() => api.mock.restore());

    return api;
}

test('getToken reaproveita token salvo quando ainda válido além da margem de 5 minutos', async (t) => {
    const repository = new FakeAuthRepository(new Date(Date.now() + 10 * 60 * 1000));
    const api = mockApi(t);
    const getAcessToken = new GetAcessToken('http://api.test', repository);

    const token = await getAcessToken.getToken('client-id', 'client-secret');

    assert.strictEqual(token, 'token-salvo');
    assert.strictEqual(api.mock.callCount(), 0);
    assert.strictEqual(repository.upInsertCalls, 0);
});

test('getToken renova token que vence dentro da margem de 5 minutos', async (t) => {
    const repository = new FakeAuthRepository(new Date(Date.now() + 4 * 60 * 1000));
    const api = mockApi(t);
    const getAcessToken = new GetAcessToken('http://api.test', repository);

    const token = await getAcessToken.getToken('client-id', 'client-secret');

    assert.strictEqual(token, 'token-novo');
    assert.strictEqual(api.mock.callCount(), 1);
    assert.strictEqual(repository.upInsertCalls, 1);
});

test('getToken renova token vencido', async (t) => {
    const repository = new FakeAuthRepository(new Date(Date.now() - 60 * 1000));
    const api = mockApi(t);
    const getAcessToken = new GetAcessToken('http://api.test', repository);

    const token = await getAcessToken.getToken('client-id', 'client-secret');

    assert.strictEqual(token, 'token-novo');
    assert.strictEqual(api.mock.callCount(), 1);
    assert.strictEqual(repository.upInsertCalls, 1);
});

test('getToken renova quando não há token salvo', async (t) => {
    const repository = new FakeAuthRepository();
    const api = mockApi(t);
    const getAcessToken = new GetAcessToken('http://api.test', repository);

    const token = await getAcessToken.getToken('client-id', 'client-secret');

    assert.strictEqual(token, 'token-novo');
    assert.strictEqual(api.mock.callCount(), 1);
    assert.strictEqual(repository.upInsertCalls, 1);
});

test('getToken renova quando expires_at salvo é inválido', async (t) => {
    const repository = new FakeAuthRepository('0000-00-00 00:00:00');
    const api = mockApi(t);
    const getAcessToken = new GetAcessToken('http://api.test', repository);

    const token = await getAcessToken.getToken('client-id', 'client-secret');

    assert.strictEqual(token, 'token-novo');
    assert.strictEqual(api.mock.callCount(), 1);
    assert.strictEqual(repository.upInsertCalls, 1);
});
