import { Path, Method, RequestConfig, ResponseType } from "./types/client-types";

class ApiClient {
  private baseUrl: string = "https://api.beloz-auth.com/v1"; 
 
  private mockResponses: Record<string, any> = {
    "/auth/login": {
      user: {
        id: "user_12345",
        email: "dev@example.com",
        name: "Developer User",
        role: "admin",
        createdAt: new Date().toISOString()
      },
      token: "mock_jwt_token_abc123xyz"
    }
  };

  async request<P extends Path, M extends Method<P>>(
    path: P,
    method: M,
    config: RequestConfig<P, M>
  ): Promise<ResponseType<P, M>> {
    
    try {
      console.log(`📡 Requesting: ${method} ${path}`);
 
      if (this.mockResponses[path as string]) {
        console.log("✅ Mock API Response:", this.mockResponses[path as string]);
       
        await new Promise(resolve => setTimeout(resolve, 500));
        return this.mockResponses[path as string];
      }  
      const init: RequestInit = {
        method,
        headers: { "Content-Type": "application/json" },
      };

      if ((config as any).body !== undefined) {
        init.body = JSON.stringify((config as any).body);
      }

      let response;
      try {
        response = await fetch(`${this.baseUrl}${path}`, init);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error("❌ Network Error:", errorMsg);
        throw new Error("Network request failed. Check your connection and CORS settings.");
      }

      if (!response.ok) {
        let errorMsg = `API request failed with status ${response.status}`;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            errorMsg = errorData.message || errorMsg;
          } else {
            const text = await response.text();
            if (text) errorMsg = text;
          }
        } catch (parseError) {
          console.error("Could not parse error response:", parseError);
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      console.log("✅ API Success:", data);
      return data;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("❌ SDK Error:", errorMsg);
      throw error;
    }
  }
}

export const sdk = new ApiClient();