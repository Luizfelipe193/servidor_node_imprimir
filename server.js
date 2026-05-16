const express = require("express");
const cors = require("cors");

const {
printer: Printer,
types: Types
} = require("node-thermal-printer");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/pedido", async (req,res)=>{

const pedido = req.body;

console.log("NOVO PEDIDO:");
console.log(pedido);

try{

// ================= IMPRESSORA COZINHA =================
let cozinha = new Printer({
type: Types.EPSON,
interface: 'tcp://192.168.1.179'
});

cozinha.alignCenter();
cozinha.bold(true);
cozinha.println("PEDIDO COZINHA");
cozinha.drawLine();

pedido.itens.forEach(item=>{
cozinha.println(`${item.nome} x${item.qtd}`);
});

if(pedido.observacao){
cozinha.drawLine();
cozinha.println("OBS:");
cozinha.println(pedido.observacao);
}

cozinha.cut();

await cozinha.execute();


// ================= IMPRESSORA CAIXA =================
let caixa = new Printer({
type: Types.EPSON,
interface: 'tcp://192.168.1.78'
});

caixa.alignCenter();
caixa.bold(true);

caixa.println("NOVO PEDIDO");
caixa.drawLine();

caixa.alignLeft();

caixa.println(`Cliente: ${pedido.nome}`);
caixa.println(`Telefone: ${pedido.fone}`);
caixa.println(`Tipo: ${pedido.tipo}`);

if(pedido.tipo === "Delivery"){
caixa.println(`Bairro: ${pedido.bairro}`);
caixa.println(`Endereco: ${pedido.endereco}`);
}

caixa.drawLine();

pedido.itens.forEach(item=>{
caixa.println(`${item.nome} x${item.qtd}`);
});

caixa.drawLine();

caixa.println(`TOTAL: R$ ${pedido.total}`);

caixa.println(`Pagamento: ${pedido.pagamento}`);

caixa.cut();

await caixa.execute();

res.json({ok:true});

}catch(err){

console.log(err);

res.status(500).json({
erro:true
});

}

});

app.listen(3000, ()=>{
console.log("Servidor funcionando!");
});