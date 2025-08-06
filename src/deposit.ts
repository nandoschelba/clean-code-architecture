import pgp from "pg-promise";
import express, { Request, Response } from "express";

const app = express();
app.use(express.json());

const connection = pgp()("postgres://postgres:123456@localhost:5434/app");

interface DepositInput {
    assetId: AssetType;
    quantity: number;
    accountId: string;
}
const assetsId = ["BTC", "USD"];
type AssetType = (typeof assetsId)[number];

// const accountsBalances = [
//     {
//         accountId: "0710e026-3c48-458e-b679-1088c84c0b42",
//         usdBalance: 500,
//         btcBalance: 500,
//     },
// ];

app.post("/deposit", async (req: Request, res: Response) => {
    const input = req.body as DepositInput;
    if (!isValidDeposit(input)) {
        return res.status(400).json({ error: "Depósito inválido." });
    }
    const [accountBalance] = await connection.query("select * from ccca.account_wallet where account_id = $1", [
        input.accountId,
    ]);
    // const accountBalance = accountsBalances.find((account) => account.accountId === input.accountId);
    if (!accountBalance) {
        return res.status(422).json({
            error: "Conta não existente.",
        });
    }
    if (!assetsId.includes(input.assetId)) {
        return res.status(422).json({
            error: "Tipo de moeda inválido.",
        });
    }
    if (input.quantity <= 0) {
        return res.status(422).json({ error: "Valor de aporte irregular." });
    }
    switch (input.assetId) {
        case "BTC":
            const balanceBTC = parseInt(accountBalance.btc_balance) + input.quantity;
            await connection.query("update ccca.account_wallet set btc_balance = $1 where account_id = $2", [
                balanceBTC,
                input.accountId,
            ]);
            break;
        case "USD":
            const balanceUSD = parseInt(accountBalance.usd_balance) + input.quantity;
            await connection.query("update ccca.account_wallet set usd_balance = $1 where account_id = $2", [
                balanceUSD,
                input.accountId,
            ]);
    }
    res.json();
});

function isValidDeposit(deposit: DepositInput) {
    return (
        typeof deposit.accountId === "string" &&
        typeof deposit.assetId === "string" &&
        typeof deposit.quantity === "number"
    );
}

app.listen(3000);
