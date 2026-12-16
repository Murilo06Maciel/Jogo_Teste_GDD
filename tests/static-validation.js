'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)];

assert.ok(scripts.length > 0, 'index.html deve conter o script principal');
for (const [index, match] of scripts.entries()) {
  assert.doesNotThrow(
    () => new vm.Script(match[1], { filename: `index.html#script-${index + 1}` }),
    `script ${index + 1} deve possuir sintaxe JavaScript válida`
  );
}

const game = scripts.map(match => match[1]).join('\\n');
assert.match(game, /this\\.perks=\\{\\}/, 'nova partida deve reiniciar os bônus');
assert.match(game, /this\\.addAfin\\('rac'\\)/, 'recompensas racionalistas devem atualizar afinidade');
assert.match(game, /this\\.addAfin\\('trad'\\)/, 'recompensas tradicionalistas devem atualizar afinidade');
assert.match(game, /helState\\(\\)[\\s\\S]*?this\\.afin/, 'estado regional deve ser calculado a partir das afinidades');
assert.match(game, /snapshot\\(\\)[\\s\\S]*?return\\s*\\{/, 'o jogo deve gerar um estado persistível');
assert.match(game, /restore\\(d\\)/, 'o jogo deve possuir rotina de restauração');
assert.match(game, /saveable\\(\\)/, 'o salvamento deve verificar estados permitidos');

console.log('AROER: validação estática concluída.');
console.log(`Scripts analisados: ${scripts.length}`);
console.log('Verificações: sintaxe, reset de bônus, afinidades, estado regional e rotinas de save/load.');
