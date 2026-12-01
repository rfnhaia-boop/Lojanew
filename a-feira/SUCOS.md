# A Feira — kits de frutas para sucos

Seção `app.html#sucos`, acessível na navegação, início e mockup de celular.

Preserva a marca: verde #103d2b, creme #fbf5e9, coral #f3673e, amarelo #f3c74f e rosa #f0d5dd; Nunito nos títulos, DM Sans nos controles. Frutas em PNG transparente. Seleção e resumo em uma coluna no celular; resumo lateral no desktop.

- Kit diário avulso, semanal de 7 dias ou ciclo mensal de 30 dias com duas entregas, separadas por 15 dias.
- De 1 a 4 copos de aproximadamente 300 ml por dia; seis combinações de sabores.
- Distribuição dos preparos e cálculo de ingredientes por entrega; peso bruto e rendimento estimados, não garantidos.
- Frete por entrega discriminado na sacola, incluindo dois fretes no mensal.
- Pedido de teste gera plano com edição, pausa, reativação, adiamento de calendário e cancelamento. Repetir pedido é uma compra única, sem assinatura automática.

## Limites

Protótipo com preços ilustrativos, salvo apenas no navegador (`a-feira-demo`). Sem cobrança, logística, estoque ou agendamento no servidor. Entrega frutas inteiras; não é suco pronto nem garantia de conservação por 15 dias. A banca precisa validar disponibilidade, quantidades, rendimento, conservação e condições de entrega antes da operação real.

## Validação

`node tests/juices.test.cjs`: distribuição de sabores, quantidades por entrega, preços, fretes e calendário. Fluxos também verificados no navegador em celular e desktop.
