import { days } from '../job.js';
/** A day for the jobs people type most. See en.js. */
export default days(`
# Enfermeira = enfermeiro, técnica de enfermagem, técnico de enfermagem, cuidadora, cuidador, socorrista, parteira | Acabou. Já tocou a campainha do 4.
pick | Escala | Dê a noite de quinta ao Tom | Trocar | Ana; já deve duas / *Tom; gosta da noite / Ninguém; ou seja, você | Ache alguém para trocar comigo a noite de quinta.
tick | Carrinho | Peça luvas M e esparadrapo | Pedir | *Luvas, M / Luvas, XXL / *Esparadrapo / Paciência | Peça o que está faltando no carrinho.
choose | Folha de pausa | Anote sua pausa | Salvar | Pausa: 30 minutos / 10 minutos, em pé / *Que pausa? | Preencha minha folha de horas da semana.
out | Convite | Escape da oficina de bem-estar | Que delícia / Estou de plantão | Calma no trabalho; terça 14h, sua folga | Diga não, com carinho, quando me chamarem de novo.
write | Para o turno da manhã | Confesse sobre o pudim | Enviar | Bom dia! Noite tranquila, desculpem a palavra. O pudim da geladeira foi uma emergência médica. Devo um a vocês. | Escreva uma passagem de plantão curta.
# Médica = médico, doutor, doutora, clínico geral, residente, cirurgião, cirurgiã, pediatra, dentista, veterinário, veterinária, farmacêutico, farmacêutica | Quarenta pacientes, um café, frio.
pick | Exames | Arquive o que dá para ler | Arquivar | Página 1 de 14; de cabeça para baixo / Folha em branco; veio duas vezes / *Hemograma; legível | Separe os exames e ponha cada um no lugar.
tick | Para assinar | Assine o atestado e a receita | Assinar | *Atestado / Minhas férias / *Receita / Formulário vazio | Deixe os papéis prontos, eu só assino.
stamp | Convênio | Carimbe cinco recursos | DE NOVO | A-12 / B-7 / C-31 / D-2 / E-19 | Escreva de novo ao convênio com tudo o que pediram.
out | Convite | Escape do treinamento do sistema | Com prazer / Tenho paciente | O novo sistema, parte 6; quinta, no almoço | Recuse tudo o que cair no meu almoço.
write | Para a recepção | Pergunte o que há às dez | Enviar | Uma dúvida: às dez tenho nove pessoas e só um de mim. Será que oito delas gostariam de outro horário? Obrigada. | Peça à recepção para mudar os horários dobrados.
# Advogada = advogado, jurídico, juiz, juíza, tabelião, estagiário de direito, estagiária de direito, consultor jurídico | Nestes termos, pede descanso.
pick | Versões | Abra a que é final de verdade | Abrir | Contrato final; não é / Contrato novo; é velho / *Contrato assinado; é este | Compare estas duas versões e diga o que mudou.
tick | Folha de horas | Cobre a ligação e o e-mail | Cobrar | *Ligação / Almoço / *E-mail sobre a ligação / Ideias no banho | Preencha minhas horas pela agenda.
choose | Carta | Termine quase com carinho | Salvar | Fecho: Beijos / *Atenciosamente / Até o tribunal | Leia este contrato e liste o que é incomum.
out | Convite | Escape do café de contatos | Será um prazer / Sem prejuízo, não | Pão de queijo e compliance; quarta 7h | Recuse o que não dá para cobrar.
write | Para a parte contrária | Peça a página que falta | Enviar | Prezada colega, recebemos as páginas um a onze e treze a quarenta. Deve ser coincidência. Podemos ver a doze? | Escreva à parte contrária e peça o que falta.
# Contador = contadora, contábil, auditor, auditora, financeiro, controller, bancário, bancária, assistente financeiro, analista financeiro, analista financeira | Bateu. Ninguém mexe em nada.
pick | Caixa de sapato | Guarde o recibo legível | Guardar | Cupom apagado; um poema? / *Nota fiscal; R$ 24,90 / Guardanapo; "almoço, juro" | Separe estes recibos e ponha numa planilha.
tick | Fechamento do mês | Cobre o extrato e a folha | Cobrar | *Extrato do banco / O tempo / *Folha de pagamento / Minha juventude | Peça a cada um os documentos que faltam.
choose | Conta | Ache uma conta para o karaokê | Lançar | Conta: Viagens / *Integração da equipe / Saúde | Lance estas despesas nas contas certas.
stamp | Conciliação | Aprove cinco contas | BATEU | 1010 / 1020 / 2010 / 4010 / 5020 | Concilie meu extrato com os livros.
write | Para um cliente | Peça os recibos com carinho | Enviar | Olá! A caixa chegou, obrigada. Tem 340 recibos, duas chaves e um sanduíche. Vocês querem as chaves de volta? | Lembre um cliente dos recibos que faltam.
# Programador = programadora, desenvolvedor, desenvolvedora, dev, engenheiro, engenheira, engenheiro de software, engenheira de software, analista de sistemas, ti, suporte | Tudo menos o código. De nada.
pick | Reunião das nove | Diga o que fez ontem | Postar | "Igual a segunda"; honesto / *"Destravei uma coisa"; soa bem / Nada; microfone mudo | Escreva meu resumo com os chamados de ontem.
tick | Chamados antigos | Feche os dois do azul | Fechar | *Botão azul / Servidor em chamas / *Botão azul demais / Login caiu | Reveja os chamados antigos e feche o que já foi.
choose | Estimativa | Estime como sempre | Salvar | Esforço: Um dia / *Um dia, ou seja, duas semanas / Ninguém sabe | Transforme esta conversa em chamados.
out | Convite | Escape da reunião sobre velocidade | Claro / Preciso reiniciar | Por que estamos mais lentos?; quinta, o dia todo | Recuse o que cair nas minhas horas de foco.
write | Para a empresa toda | Explique a queda em português | Enviar | Oi, pessoal, voltou tudo. A causa foi um espaço. Um só. Conversamos com ele e não vai se repetir. | Explique esta queda para quem não programa.
# Designer = designer gráfico, designer gráfica, arquiteto, arquiteta, ilustrador, ilustradora, diretor de arte, diretora de arte, fotógrafo, fotógrafa, social media, publicitário, publicitária | O logo ficou maior. O resto piorou.
pick | Comentários | Pegue o que serve para algo | Aceitar | "Mais uau"; vendas / *"Logo cortado"; verdade / "Minha sobrinha desenha"; que bom | Tire destes comentários o que preciso mudar.
tick | Arquivos | Apague os dois finais velhos | Apagar | *Final, velho / Manual da marca / *Final, mais velho / Logo em vetor | Arrume a pasta do meu projeto.
choose | Cor | Escolha o azul que o chefe quer | Salvar | Azul: O antigo / *O do carro da esposa / Azul, mas verde | Anote o que foi decidido sobre as cores.
stamp | Fotos de banco | Recuse cinco apertos de mão | NÃO | Mão 1 / Mão 2 / Mão 3 / Mão 4 / Mão 5 | Ache fotos livres que não pareçam de banco.
write | Para o cliente | Diga não à letra de casamento | Enviar | Obrigada pela ideia! Essa letra é muito carinhosa. Demais. Sua cobrança parece convite. Vamos conversar? | Responda ao cliente com carinho e salve o layout.
# Vendedor = vendedora, vendas, representante comercial, corretor, corretora, corretor de imóveis, corretora de imóveis, executivo de vendas, executiva de vendas, corretor de seguros | Só passando para dar boa-noite.
pick | Retornos | Escreva a quem abriu 14 vezes | Escrever | Dana; de férias desde junho / *Vítor; abriu 14 vezes / Lu; "me tirem da lista" | Escreva a todos que ainda não responderam.
tick | Ficha do cliente | Preencha o que o chefe olha | Salvar | *Próximo passo / Número do sapato / *Data de fechamento / Sentimentos | Passe minhas anotações para as fichas.
choose | O cliente grande | Seja sincero sobre a venda grande | Mover | Etapa: Ganha / *"Eles amaram" / Perdida no jurídico | Diga quais orçamentos adormeceram.
stamp | Cartões | Passe cinco cartões para a lista | PRONTO | Cartão 1 / Cartão 2 / Cartão 3 / Cartão 4 / Cartão 5 | Transforme estes cartões em contatos.
write | Para o Vítor | Insista sem insistir | Enviar | Oi, Vítor! Não estou insistindo. Só passei perto da sua caixa de entrada. Quinta serve, ou paro de ser charmoso? | Escreva um retorno curto que não pareça cobrança.
# RH = recursos humanos, recrutador, recrutadora, analista de rh, gerente de rh, departamento pessoal | Vamos guardar seu currículo. De verdade.
pick | Candidatos | Chame quem leu a vaga | Chamar | "Prezados senhores"; outra empresa / *Nora; conhece a vaga / "Ninja"; sem endereço | Leia os currículos e diga quem combina e por quê.
tick | Vaga | Tire "ninja" e "somos família" | Tirar | *Ninja / Salário / *Somos família / Horário | Escreva uma vaga que dê vontade de ler.
fill | Entrevista | Ponha a Nora na terça às três | Marcar | Quem = Nora / Quando = Terça, 15h / Sala = A que tem cadeiras | Ache um horário que sirva para nós quatro.
stamp | Férias | Aprove cinco férias | APROVEITA | Lia / Caio / Duda / Tom / Bia | Veja se as férias não batem umas com as outras.
write | Para a copa inteira | Escreva o bilhete do peixe | Enviar | Oi, gente. Isto não é sobre ninguém. Peixe é uma delícia. O micro-ondas é de todos. As duas coisas são verdade. RH | Escreva um bilhete simpático para a copa.
# Chefe = patrão, patroa, fundador, fundadora, empresário, empresária, empreendedor, empreendedora, autônomo, autônoma, dono, dona, diretor, diretora, gerente, ceo, mei | Hoje ninguém pediu demissão. Nem eu.
pick | Assinaturas | Cancele a que ninguém usa | Cancelar | Café; segura a casa / *Horóscopo da equipe; R$ 89 / O banco; tentador | Ache as assinaturas que ninguém usa e cancele.
tick | Relatório | Fique com a curva boa e a foto | Manter | *Curva que sobe / Curva que desce / *Foto da equipe / Aprendizados | Faça um relatório com os números do mês passado.
choose | Situação | Diga do jeito que se diz | Salvar | Estado: Sem um real / *Muito interesse / Pergunte à minha mãe | Escreva o que importa mesmo nesta semana.
out | Convite | Escape do cafezinho rápido | Quando quiser / Cabeça ocupada | "Só para trocar uma ideia"; quinta 16h | Diga não, com carinho, a todo cafezinho rápido.
write | Para a equipe | Agradeça como gente | Enviar | Obrigado, pessoal. Baita semana. Desliguem o computador. O slide sobre descansar eu faço. | Escreva um agradecimento curto para a equipe.
# Estudante = universitário, universitária, aluno, aluna, mestrando, mestranda, doutorando, doutoranda, estagiário, estagiária, vestibulando, vestibulanda | Prazo 23h59. Enviado 23h58. Dormindo 0h04.
pick | Biblioteca | Pegue o volume que ninguém tem | Emprestar | Volume 1; 40 na fila / *Volume 2; aqui, que estranho / O filme; não vale | Ache cinco boas fontes para o meu TCC.
tick | Trabalho em grupo | Agradeça aos dois que fizeram algo | Agradecer | *Mia / Joca, "na correria" / *Omar / "Quem é?" | Faça um plano com datas para o trabalho em grupo.
choose | Desculpa | Escolha uma que ainda não usamos | Salvar | Motivo: O cachorro / *O ônibus / O cachorro, de novo | Transforme minhas anotações em perguntas.
out | Convite | Escape do grupo de estudo | Que legal / Estudo sozinha | "A gente nunca estuda lá"; terça 20h | Organize minha semana para eu também dormir.
write | Para a professora | Peça mais dois dias | Enviar | Professora, o trabalho está quase pronto. Tenho o título, o fim e um ótimo pressentimento. Posso entregar o resto na sexta? | Peça mais prazo, com educação e a tempo.
# Mãe = pai, mamãe, papai, dona de casa, dono de casa, avó, avô, vovó, vovô, babá, pais | Quem me chamou? Cadê o celular? Na minha mão.
pick | Mochila da natação | Ache o outro pé de pato | Guardar | Uma meia; não é nossa / *Pé de pato azul; debaixo da cama / Óculos; de boneca | Faça a lista da mochila para cada dia.
tick | Agenda da escola | Assine o passeio e as alergias | Assinar | *Passeio ao zoológico / Abaixo-assinado do recreio / *Alergias / Festa junina, de novo | Leia o recado da escola e diga o que fazer e até quando.
choose | Jantar | Algo que os três comam | Cozinhar | Hoje: Peixe / *Macarrão puro / Macarrão com sermão | Planeje cinco jantares e a lista do mercado.
out | Convite | Escape do sétimo aniversário | Que alegria / Temos um compromisso | Cama elástica, 20 crianças; domingo 10h | Responda aos convites e ache os presentes.
write | Para o grupo dos pais | Pergunte de quem é o casaco | Enviar | Oi! Estamos com um casaco que não é nosso. Dentro há onze pedras e meio pão de queijo. Estão bem e esperam vocês. | Resuma o grupo dos pais. O que eu preciso fazer?
`);
