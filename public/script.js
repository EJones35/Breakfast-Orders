fetch("/menu")
	.then(response => {
		return response.json();
	})
	.then(data => {
		const menu = document.getElementById("menu");
		data.forEach(item => {

			const itemDiv = document.createElement("div");
			itemDiv.classList.add("itemDiv");

			itemDiv.innerHTML += `<h3 class="itemName">${item.name}</h3>`;
			if (item.description.length == 0) {
				itemDiv.innerHTML += `<p class="itemDescription">No description found.</p>`;
			} else {
				itemDiv.innerHTML += `<p class="itemDescription">${item.description}</p>`;
			}

			let tags = "";
			
			if (item.tags.length > 0) {
				item.tags.forEach(tag => {
					tags += `<span class="pill">${tag}</span>`;
				});
				itemDiv.innerHTML += `<p class="tags">${tags}</p>`;
			}

			let customisations = "";

			if (item.customisations.length > 0) {
				item.customisations.forEach(customisation => {
					if (customisations.length == 0) {
						customisations += `${customisation.name}`;
					} else {
						customisations += `, ${customisation.name}`;
					}
				});
				itemDiv.innerHTML += `<p class="itemCustomisations">Customisations: ${customisations}</p>`;
			}

			menu.appendChild(itemDiv);

		});
	})
	.catch(error => {
		console.log(`An error (${error}) occured.`);
	});

document.getElementById("cancelSignIn").addEventListener("click", () => {	
    document.getElementById("signInDialog").close();
});

document.getElementById("confirmSignIn").addEventListener("click", () => {
	document.getElementById("signInError").textContent = "";
	const password = document.getElementById("signInPassword").value;
	fetch("/login", {
		method: "POST",
	    headers: {
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			password: password
		})
	})
	.then(response => response.json())
	.then(data => {
		if (data.success) {
			document.getElementById("signInDialog").close();
			initialise();
			const password = document.getElementById("signInPassword").value;
			console.log("Password entered:", password);
		} else {
			document.getElementById("signInError").textContent = "Wrong password.";
		}
	});
});

function getSignedInInfo() {
    return fetch("/session")
        .then(response => response.json());
}

function signOut() {
    fetch("/logout", {
        method: "POST"
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
			initialise();
        }
    });
}

async function initialise() {
	const signedInInfo = await getSignedInInfo();
    const signedIn = signedInInfo.signedIn;
	const role = signedInInfo.role;

	if (signedIn) {
		document.getElementById("signInDiv").innerHTML = `<button onclick="signOut();">Sign Out</button>
		<p>Signed in as ${role}.</p>`;
	} else {
		document.getElementById("signInDiv").innerHTML = `<button onclick="document.getElementById('signInDialog').showModal();">Sign In</button>`;
	}
}

initialise()
