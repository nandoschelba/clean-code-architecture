import axios from "axios";

axios.defaults.validateStatus = () => true;

const baseURL = "http://localhost:3000/deposit";

test("Deve depositar fundos USD a uma conta", async () => {
    //given
    const depositInput = {
        assetId: "USD",
        quantity: 1000,
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    };
    //when
    const responseDeposit = await axios.post(baseURL, depositInput);
    const depositData = responseDeposit.status;
    //then
    expect(depositData).toBe(200);
});

test("Deve depositar fundos BTC a uma conta", async () => {
    const depositInput = {
        assetId: "BTC",
        quantity: 0.1,
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    };
    const responseDeposit = await axios.post(baseURL, depositInput);
    const depositData = responseDeposit.status;
    expect(depositData).toBe(200);
});

test("Não deve depositar fundos a uma conta inexistente", async () => {
    const depositInput = {
        assetId: "USD",
        quantity: 1000,
        accountId: "0210e026-3c48-458e-b679-1088c84c0b42",
    };
    const responseDeposit = await axios.post(baseURL, depositInput);
    const outputData = responseDeposit.data;
    expect(responseDeposit.status).toBe(422);
    expect(outputData.error).toBe("Conta não existente.");
});

test("Não deve depositar fundos com moeda inválida", async () => {
    const depositInput = {
        assetId: "R$",
        quantity: 1000,
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    };
    const responseDeposit = await axios.post(baseURL, depositInput);
    const outputData = responseDeposit.data;
    expect(responseDeposit.status).toBe(422);
    expect(outputData.error).toBe("Tipo de moeda inválido.");
});

test("Não deve depositar fundos com valor menor ou igual a zero", async () => {
    const depositInputBTC = {
        assetId: "BTC",
        quantity: 0,
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    };
    const responseDepositBtc = await axios.post(baseURL, depositInputBTC);
    const outputDataBtc = responseDepositBtc.data;
    expect(responseDepositBtc.status).toBe(422);
    expect(outputDataBtc.error).toBe("Valor de aporte irregular.");

    const depositInputUSD = { ...depositInputBTC, assetId: "USD", quantity: -1 };
    const responseDepositUsd = await axios.post(baseURL, depositInputUSD);
    const outputDataUsd = responseDepositUsd.data;
    expect(responseDepositUsd.status).toBe(422);
    expect(outputDataUsd.error).toBe("Valor de aporte irregular.");
});

test.each([
    {
        assetId: "USD",
        quantity: 1000,
    },
    {
        quantity: 1000,
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    },
    {
        assetId: "USD",
        accountId: "71a74868-79ea-44af-a55b-35c6ff5c8c00",
    },
])("Não deve aceitar depósitos com body parcial", async (input) => {
    const responseDeposit = await axios.post(baseURL, input);
    const outputDeposit = responseDeposit.data;
    expect(responseDeposit.status).toBe(400);
    expect(outputDeposit.error).toBe("Depósito inválido.");
});
