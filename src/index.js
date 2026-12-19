export default {
	async fetch(request, env) {
		let status = null
		let message = null
		let menu = [];
		
		const url = new URL(request.url);
		if (url.pathname == "/orders") {
			message = "Welcome to the orders page!"
		} else if (url.pathname == "/menu") {
			menu = await env.DB.prepare("SELECT * FROM menu_items").all();
			message = "Welcome to the menu page!"
		} else if (url.pathname === "/health") {
			try {
				await env.DB.prepare("SELECT 1").first();
				
				status = "online"
				message = "connected"
			} catch (error) {
				status = "error"
				message = "disconnected"
			}
		} else {
			message = "Invalid page!"
		}
	
		
		return new Response(
			JSON.stringify({
				status: status,
				message: message,
				menu: menu.results
			}),
			{
				headers: {
					"Content-Type": "application/json"
				}
			}
		);
	}
};
