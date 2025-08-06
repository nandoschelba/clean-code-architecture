import axios from "axios";

axios.defaults.validateStatus = () => true;

const baseURL = "http://localhost:3000/withdraw";

test("Não deve sacar de uma conta inexistente.", async () => {
    const input = {
        accountId: "0350e026-3c48-458e-b679-1088c84c0b42",
        assetId: "BTC",
        quantity: 50,
    };
    const response = await axios.post(baseURL, input);
    const output = response.data;
    expect(response.status).toBe(422);
    expect(output.error).toBe("Conta não existente.");
});

test("Não deve sacar de ativo inexistente.", async () => {
    const input = {
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
        assetId: "R$",
        quantity: 50,
    };
    const response = await axios.post(baseURL, input);
    const output = response.data;
    expect(response.status).toBe(422);
    expect(output.error).toBe("Tipo de moeda inválido.");
});

test("Não deve sacar valor maior que o existente na conta", async () => {
    const input = {
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
        assetId: "BTC",
        quantity: 50,
    };
    const response = await axios.post(baseURL, input);
    const output = response.data;
    expect(response.status).toBe(422);
    expect(output.error).toBe("Saldo insuficiente.");
});

test("Deve sacar valor da conta", async () => {
    const input = {
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
        assetId: "USD",
        quantity: 1,
    };
    const response = await axios.post(baseURL, input);
    expect(response.status).toBe(200);
});
