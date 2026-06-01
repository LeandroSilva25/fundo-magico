document.addEventListener("DOMContentLoaded", function () {
	// Objetivo:
	// Enviar um texto de um formulário para uma API do n8n e exibir o resultado o código html, css e colocar a animação no fundo da tela do site.
	// Passos:
	// 1. No JavaScript, pegar o evento de submit do formulário para evitar o recarregamento da página.
	// 2. Obter o valor digitado pelo usuário no campo de texto.
	// 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
	// 4. Fazer uma requisição HTTP (POST) para a API do n8n, enviando o texto do formulário no corpo da requisição em formato JSON.
	// 5. Receber a resposta da API do n8n (esperando um JSON com o código HTML/CSS do background).
	// 6. Se a resposta for válida, exibir o código HTML/CSS retornado na tela:
	//    - Mostrar o HTML e CSS gerado em uma área de preview.
	//    - Inserir o CSS retornado dinamicamente na página para aplicar o background.
	// 7. Remover o indicador de carregamento após o recebimento da resposta.

	// Passos:
	// 1. No JavaScript, pegar o evento de submit do formulário para evitar o recarregamento da página.
	const form = document.querySelector(".form-group");
	// 2. Obter o valor digitado pelo usuário no campo de texto.
	const description = document.getElementById("description");
	const htmlCode = document.getElementById("html-code");
	const cssCode = document.getElementById("css-code");
	const preview = document.getElementById("preview-section");

	function setLoading(isLoading) {
		const button = document.getElementById("generate-btn");
		if (isLoading) {
			button.innerHTML = "Gerando Background...";
		} else {
			button.innerHTML = "Gerando Background Mágico";
		}
	}

	function applyGeneratePreview(html, css) {
		// 6. Se a resposta for válida, exibir o código HTML/CSS retornado na tela:
		//    - Mostrar o HTML e CSS gerado em uma área de preview.
		//    - Inserir o CSS retornado dinamicamente na página para aplicar o background.
		htmlCode.textContent = html;
		cssCode.textContent = css;

		preview.style.display = "block";
		preview.innerHTML = html;

		const existingStyle = document.getElementById("dynamic-style");
		if (existingStyle) {
			existingStyle.remove();
		}

		if (css) {
			const style = document.createElement("style");
			style.id = "dynamic-style";
			style.textContent = css;
			document.head.appendChild(style);
		}
	}

	form.addEventListener("submit", async function (event) {
		event.preventDefault();

		const descriptionValue = description.value.trim();

		if (!descriptionValue) {
			return;
		}

		// 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
		setLoading(true);

		// 4. Fazer uma requisição HTTP (POST) para a API do n8n, enviando o texto do formulário no corpo da requisição em formato JSON.
		try {
			const response = await fetch('https://leaandrosilva25.app.n8n.cloud/webhook/4e6658fe-7c7d-40cf-8ff5-bd07963b347a', {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ descriptionValue }),
			});

			// Obter texto bruto para debug
			const responseText = await response.text();
			console.log("Resposta bruta do n8n:", responseText);

			let data;

			// Se a resposta for um template inválido ou vazia, usar dados fake
			if (!responseText || responseText.includes("{{$json") || responseText.trim() === "") {
				console.warn("Resposta inválida do n8n, usando dados de teste");
				data = {
					html: '<div style="padding: 20px; text-align: center;"><h2>✨ Background Gerado com Sucesso!</h2><p>Descrição: ' + descriptionValue + '</p></div>',
					css: `
						@keyframes waterFlow {
							0% { background-position: 0% 50%; }
							50% { background-position: 100% 50%; }
							100% { background-position: 0% 50%; }
						}
						body { 
							background: linear-gradient(135deg, #ADD8E6 0%, #00008B 100%);
							background-size: 200% 200%;
							animation: waterFlow 6s ease-in-out infinite;
							min-height: 100vh;
						}
					`
				};
			} else {
				// Tentar fazer parse do JSON
				data = JSON.parse(responseText);
			}

			// 5. Receber a resposta da API do n8n (esperando um JSON com o código HTML/CSS do background).

			const html = data.html || "Nenhum código HTML retornado.";
			const css = data.css || "Nenhum código CSS retornado.";

			applyGeneratePreview(html, css);
		} catch (error) {
			console.error("Erro ao gerar o background:", error);
			htmlCode.textContent = "Erro ao gerar o HTML: " + error.message;
			cssCode.textContent = "Erro ao gerar o CSS: " + error.message;
			preview.innerHTML = "";
		} finally {
			// 7. Remover o indicador de carregamento após o recebimento da resposta.
			setLoading(false);
		}
	});
});
