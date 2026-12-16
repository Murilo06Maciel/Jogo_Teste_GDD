# Jogo_Teste_GDD

## Protótipo original

O protótipo original permanece preservado na raiz do repositório.

- [Abrir protótipo original](https://murilo06maciel.github.io/Jogo_Teste_GDD/index.html)

## Nova edição — AROER: O Príncipe Exilado 2.5D

A nova implementação foi criada de forma independente na pasta `aroer-2.5d/`, sem sobrescrever o protótipo original.

- [Jogar AROER 2.5D](https://murilo06maciel.github.io/Jogo_Teste_GDD/aroer-2.5d/)
- [Código-fonte e documentação da nova edição](./aroer-2.5d/README.md)
- [Testes automatizados do núcleo](./aroer-2.5d/tests/game.test.js)
- [Smoke test de navegador](./aroer-2.5d/tests/browser-smoke.mjs)

A nova edição utiliza Three.js para cenário 3D estilizado, personagens 2D animados, câmera Top-Down inclinada, iluminação dinâmica, ciclo dia/noite, efeitos de Magia Profanada e interface 2D.

Para executar localmente, entre na pasta `aroer-2.5d` e use:

~~~bash
python -m http.server 8000
~~~

Depois acesse http://localhost:8000. É necessário navegador com WebGL e conexão à internet para carregar Three.js pelo CDN.

## Feedback

Formulário de feedback e sugestões: https://forms.gle/84Dt3x1bNxnLj6547
