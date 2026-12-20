fetch("/menu")
	.then(response => {
		return response.json();
	})
	.then(data => {
		const menu = document.getElementById("menu");
		data.forEach(item => {

			const itemDiv = document.createElement("div");

			itemDiv.innerHTML += `<h3 class="itemName">${item.name}</h3>`;
			itemDiv.innerHTML += `<p class="itemDescription">${item.description}</p>`;

			let tags = "";
			
			if (item.tags.length > 0) {
				item.tags.forEach(tag => {
					tags += ` | ${tag}`;
				});
				itemDiv.innerHTML += `<p class="itemTags">Tags: ${tags}</p>`;
			}

			let customisations = "";

			if (item.customisations.length > 0) {
				item.customisations.forEach(customisation => {
					customisations += ` | ${customisation.name}`;
				});
				itemDiv.innerHTML += `<p class="itemCustomisations">Customisations: ${customisations}</p>`;
			}

			menu.appendChild(itemDiv);

		});
	})
	.catch(error => {
		console.log("An error occured.")
	});
