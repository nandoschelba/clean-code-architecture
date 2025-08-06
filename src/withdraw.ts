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

app.post("/withdraw", async (req: Request, res: Response) => {
    const input = req.body as DepositInput;
    const [wallet] = await connection.query("select * from ccca.account_wallet where account_id = $1", [
        input.accountId,
    ]);
    if (!wallet) {
        return res.status(422).json({ error: "Conta não existente." });
    }
    if (!isAsset(input.assetId)) {
        return res.status(422).json({ error: "Tipo de moeda inválido." });
    }
    switch (input.assetId) {
        case "BTC":
            if (!hasEnoughAmount(parseInt(wallet.btc_balance), input.quantity)) {
                return res.status(422).json({ error: "Saldo insuficiente." });
            }
            const balanceBTC = parseInt(wallet.btc_balance) - input.quantity;
            await connection.query("update ccca.account_wallet set btc_balance = $1 where account_id = $2", [
                balanceBTC,
                input.accountId,
            ]);
            break;
        case "USD":
            if (!hasEnoughAmount(parseInt(wallet.usd_balance), input.quantity)) {
                return res.status(422).json({ error: "Saldo insuficiente." });
            }
            const balanceUSD = parseInt(wallet.usd_balance) - input.quantity;
            await connection.query("update ccca.account_wallet set usd_balance = $1 where account_id = $2", [
                balanceUSD,
                input.accountId,
            ]);
            break;
    }
    res.json(200);
});

function isAsset(asset: string): asset is AssetType {
    return assetsId.includes(asset as AssetType);
}

function hasEnoughAmount(balance: number, withdrawAmount: number): boolean {
    return balance >= withdrawAmount;
}

app.listen(3000);
