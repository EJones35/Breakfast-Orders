export default {
	async fetch(request, env) {
		let status = null
		let message = null
		
		const url = new URL(request.url);
		if (url.pathname == "/orders") {
			message = "Welcome to the orders page!"
		} else if (url.pathname == "/menu") {
			const menu = await env.DB.prepare("SELECT * FROM menu_items").all();
			return Response.json({
	          menu: menu.results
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
