async function getSession(request, env) {
	try {
		const cookieHeader = request.headers.get("Cookie")
		if (cookieHeader === null) {
			return null;
		}
		const sessionCookie = cookieHeader.split(";").find(cookie => cookie.trim().startsWith("signIn="))
		if (sessionCookie === undefined) {
			return null;
		}
		
		const cookieValue = sessionCookie.trim().slice("signIn=".length);
		const payload = cookieValue.split(".")[0];
		const signatureBase64 = cookieValue.split(".")[1];
	
		const signature = signatureBase64.replace(/\-/g, "+").replace(/_/g, "/");
	
		const paddedSignature = signature.padEnd(
		    Math.ceil(signature.length / 4) * 4,
		    "="
		);
	
		const signatureBytes = new Uint8Array(
		    [...atob(paddedSignature)].map(char => char.charCodeAt(0))
		);
	
		const key = await crypto.subtle.importKey(
		    "raw",
		    new TextEncoder().encode(env.SESSION_SECRET),
		    { name: "HMAC", hash: "SHA-256" },
		    false,
		    ["verify"]
		);
	
		const isValid = await crypto.subtle.verify("HMAC", key, signatureBytes, new TextEncoder().encode(payload))
	
		if (!isValid) {
		    return null;
		}
	
		const session = JSON.parse(atob(payload));
	
		if (!(session.role == "admin" || session.role == "user")) {
			return null;
		}
		return session;
	} catch(error) {
		console.log(`An error occured: ${error}`);
		return null;
	}
}

function getSignedInInfo() {
    return fetch("/session")
        .then(response => response.json());
}

export default {
	async fetch(request, env) {
		let status = null
		let message = null
		
		const url = new URL(request.url);
		if (url.pathname == "/login" && request.method == "POST") {
			const data = await request.json();

			const password = data.password;

			let role = null;

			if (password === env.ADMIN_PASSWORD) {
			    role = "admin";
			} else if (password === env.USER_PASSWORD) {
			    role = "user";
			} else {
				return Response.json(
				    { error: "Invalid password" },
				    { status: 401 }
				);
			}
			
			const token = crypto.randomUUID();

			const session = {
			    role: role,
			    token: token
			};
			const payload = btoa(JSON.stringify(session));

			const key = await crypto.subtle.importKey(
			    "raw",
			    new TextEncoder().encode(env.SESSION_SECRET),
			    { name: "HMAC", hash: "SHA-256" },
			    false,
			    ["sign"]
			);

			const signature = await crypto.subtle.sign(
			    "HMAC",
			    key,
			    new TextEncoder().encode(payload)
			);

			const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
			    .replace(/\+/g, "-")
			    .replace(/\//g, "_")
			    .replace(/=+$/g, "");

			const cookieValue = payload + "." + signatureBase64;

			const cookie = `signIn=${cookieValue}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=315360000`;

			return Response.json(
			    { success: true },
			    {
			        headers: {
			            "Set-Cookie": cookie
			        }
			    }
			);
		} else if (url.pathname == "/logout" && request.method == "POST") {
			const cookie = "signIn=; Max-Age=0; Path=/";
			return Response.json(
			    { success: true },
			    {
			        headers: {
			            "Set-Cookie": cookie
			        }
			    }
			);
		} else if (url.pathname == "/orders") {
			message = "Welcome to the orders page!"
		} else if (url.pathname == "/menu" && request.method == "GET") {
			const menu = await env.DB.prepare(`SELECT
    menu_items.id,
    menu_items.name,
    menu_items.description,
    menu_items.image_url,
    menu_items.available,
    menu_items.created_at,
    menu_items.updated_at,
    json_group_array(tags.name) FILTER (WHERE tags.id IS NOT NULL) AS tags
FROM menu_items
LEFT JOIN item_tags ON menu_items.id = item_tags.item_id
LEFT JOIN tags ON item_tags.tag_id = tags.id
GROUP BY menu_items.id;`).all();
			const customisations = await env.DB.prepare(`SELECT
menu_items.id AS menu_item_id,
customisation_groups.id,
customisation_groups.name,
customisation_groups.selection_type, json_group_array(customisation_options.name) AS options
FROM customisation_groups
JOIN item_customisations ON customisation_groups.id = item_customisations.group_id
JOIN menu_items ON item_customisations.item_id = menu_items.id
JOIN customisation_options ON customisation_groups.id=customisation_options.group_id
GROUP BY menu_items.id, customisation_groups.id`).all();
			const menuCustomisations = customisations.results.map(item => {
				const newItem = {
			    	...item,
				    options: JSON.parse(item.options)
				};
				return newItem
			});
			const menuItems = menu.results.map(item => {
				const newItem = {
			    	...item,
				    tags: JSON.parse(item.tags),
                    customisations: menuCustomisations.filter(customisation => customisation.menu_item_id === item.id)
				};
				return newItem
			});
			return Response.json(menuItems);
		} else if (url.pathname == "/menu" && request.method == "POST") {
			const session = await getSession(request, env);
			if (session === null || session.role !== "admin") {
				return Response.json(
				    { error: "Forbidden" },
				    { status: 403 }
				);
			}
			const data = await request.json();
			const name = data.name;
			const description = data.description;

			const result = await env.DB.prepare("INSERT INTO menu_items (name, description) VALUES (?, ?)").bind(name, description).run();

			return Response.json({
			    success: true,
			    message: "Menu item added"
			});
		} else if (url.pathname === "/health") {
			try {
				await env.DB.prepare("SELECT 1").first();
				
				status = "online"
				message = "connected"
			} catch (error) {
				status = "error"
				message = "disconnected"
			}
		} else if (url.pathname === "/session") {
			const session = await getSession(request, env);
			let role = null
			if (session) {
				role = session.role
			}
			return new Response(
			JSON.stringify({
				signedIn: session !== null,
				role: role,
			}),
		);
		} else {
			message = "Invalid page!"
		}
	
		
		return new Response(
			JSON.stringify({
				status: status,
				message: message,
			}),
			{
				headers: {
					"Content-Type": "application/json"
				}
			}
		);
	}
};
