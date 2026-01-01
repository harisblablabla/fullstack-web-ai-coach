"""OpenRouter API client for AI completions."""
import logging
from typing import Any

import httpx

from app.config import get_settings


logger = logging.getLogger(__name__)
settings = get_settings()


class OpenRouterService:
    """Service for interacting with OpenRouter API."""
    
    def __init__(self):
        self.base_url = settings.openrouter_base_url
        self.api_key = settings.openrouter_api_key
        self.model = settings.openrouter_model
        
    async def chat_completion(
        self,
        system_prompt: str,
        user_message: str,
        temperature: float = 0.7,
        max_tokens: int = 500,
    ) -> str:
        """Generate a chat completion using OpenRouter.
        
        Args:
            system_prompt: System instructions for the AI
            user_message: User's message/question
            temperature: Sampling temperature (0-1)
            max_tokens: Maximum tokens in response
            
        Returns:
            AI-generated response text
        """
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://health-coach.local",
            "X-Title": "AI Health Coach",
        }
        
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload,
                )
                response.raise_for_status()
                
                data = response.json()
                return data["choices"][0]["message"]["content"]
                
        except httpx.HTTPStatusError as e:
            logger.error(f"OpenRouter API error: {e.response.status_code} - {e.response.text}")
            raise
        except httpx.RequestError as e:
            logger.error(f"OpenRouter request error: {e}")
            raise
        except (KeyError, IndexError) as e:
            logger.error(f"Unexpected OpenRouter response format: {e}")
            raise ValueError("Invalid response from AI service")
    
    async def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding for text using OpenRouter.
        
        Args:
            text: Text to generate embedding for
            
        Returns:
            Embedding vector as list of floats
        """
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        
        payload = {
            "model": settings.embedding_model,
            "input": text,
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/embeddings",
                    headers=headers,
                    json=payload,
                )
                response.raise_for_status()
                
                data = response.json()
                return data["data"][0]["embedding"]
                
        except httpx.HTTPStatusError as e:
            logger.error(f"OpenRouter embedding error: {e.response.status_code}")
            raise
        except httpx.RequestError as e:
            logger.error(f"OpenRouter embedding request error: {e}")
            raise


# Singleton instance
_openrouter_service: OpenRouterService | None = None


def get_openrouter_service() -> OpenRouterService:
    """Get or create OpenRouter service instance."""
    global _openrouter_service
    if _openrouter_service is None:
        _openrouter_service = OpenRouterService()
    return _openrouter_service
