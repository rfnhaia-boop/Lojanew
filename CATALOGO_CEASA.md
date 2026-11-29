# Catálogo de referência CEASA

Abra `dist/catalogo-ceasa.html` por um servidor HTTP (por exemplo, `python -m http.server --directory dist`). O marketplace oferece acesso pelo início e pela tela Explorar.

`dist/catalogo-ceasa.json` contém o cadastro para sincronização futura com ERP. Cada entrada separa família, variedade/maturação, unidade, opções de apresentação, fonte, imagem ilustrativa, ofertas e fotos do lote. O script `scripts/build_ceasa_reference.py` reproduz o JSON.

## Regras de integração

- A identificação da variedade e a maturação devem acompanhar o produto do ERP. A apresentação (caixa, saco, bandeja, solto) pertence à oferta do Box; não é variedade.
- Nenhum preço ou estoque deste catálogo é real. `sellerOffers` e `lotPhotos` começam vazios e devem ser preenchidos pelo Box após autenticação e validação.
- Os arquivos `dist/assets/variedades/*.png` são imagens ilustrativas geradas para 24 referências de tomate, manga e abacaxi; cada foto de lote deve ser enviada pelo vendedor e permanecer identificada como foto do lote.
- Famílias sem imagem recebem aviso de foto pendente. Não reutilizar foto de outra variedade para ocultar essa pendência.
- `offerStatus: sob_consulta` significa que o item é apenas referência: não deve ser incluído no carrinho até existir oferta do Box.
- Ao reconciliar itens importados do ERP, confirmar unidade, embalagem, variedade e maturação antes de sugerir equivalências. “Tomate verde” não substitui automaticamente “tomate vermelho”.

Base inicial em expansão: 135 referências, incluindo 57 especificações de 7 famílias e 78 famílias adicionais. A base atual do marketplace mantém 58 produtos demonstrativos. Esta edição não afirma cobrir todos os itens comercializados em cada CEASA regional.

Fontes principais: [Guia CEAGESP](https://ceagesp.gov.br/hortiescolha/guia-de-variedades/), [Tomate](https://ceagesp.gov.br/hortiescolha/hortipedia/tomate/), [Manga](https://ceagesp.gov.br/hortiescolha/hortipedia/manga/), [Abacaxi](https://ceagesp.gov.br/hortiescolha/hortipedia/abacaxi-2/), [Banana](https://ceagesp.gov.br/hortiescolha/hortipedia/banana/), [Mamão](https://ceagesp.gov.br/hortiescolha/hortipedia/mamao/), [Laranja](https://ceagesp.gov.br/hortiescolha/hortipedia/laranja/) e [Uva](https://ceagesp.gov.br/hortiescolha/hortipedia/uva/).
