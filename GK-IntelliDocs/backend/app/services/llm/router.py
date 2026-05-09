import httpx
import json
from typing import List, Dict, Optional, AsyncIterator
from app.core.config import settings

async def route_llm(
    messages: List[Dict],
    system_prompt: str = "",
    llm: Optional[str] = None,
    stream: bool = False
) -> str:
    """Route to the appropriate LLM based on configuration."""
    chosen = llm or settings.DEFAULT_LLM

    if chosen == "gemini" and settings.GEMINI_API_KEY:
        return await call_gemini(messages, system_prompt)
    elif chosen == "groq" and settings.GROQ_API_KEY:
        return await call_groq(messages, system_prompt)
    elif chosen == "ollama":
        return await call_ollama(messages, system_prompt)
    elif chosen == "openai" and settings.OPENAI_API_KEY:
        return await call_openai(messages, system_prompt)
    else:
        # Auto-fallback chain
        if settings.GEMINI_API_KEY:
            return await call_gemini(messages, system_prompt)
        elif settings.GROQ_API_KEY:
            return await call_groq(messages, system_prompt)
        else:
            return await call_ollama(messages, system_prompt)

async def call_gemini(messages: List[Dict], system_prompt: str = "") -> str:
    """Call Google Gemini API."""
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel(
            "gemini-1.5-flash",
            system_instruction=system_prompt if system_prompt else None
        )
        # Convert messages to Gemini format
        chat_history = []
        for msg in messages[:-1]:
            role = "user" if msg["role"] == "user" else "model"
            chat_history.append({"role": role, "parts": [msg["content"]]})

        chat = model.start_chat(history=chat_history)
        last_msg = messages[-1]["content"] if messages else ""
        response = chat.send_message(last_msg)
        return response.text
    except Exception as e:
        return f"Gemini error: {str(e)}"

async def call_groq(messages: List[Dict], system_prompt: str = "") -> str:
    """Call Groq API."""
    try:
        from groq import AsyncGroq
        client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        all_messages = []
        if system_prompt:
            all_messages.append({"role": "system", "content": system_prompt})
        all_messages.extend(messages)

        response = await client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=all_messages,
            max_tokens=2048,
            temperature=0.1
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Groq error: {str(e)}"

async def call_ollama(messages: List[Dict], system_prompt: str = "") -> str:
    """Call local Ollama API."""
    try:
        all_messages = []
        if system_prompt:
            all_messages.append({"role": "system", "content": system_prompt})
        all_messages.extend(messages)

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{settings.OLLAMA_BASE_URL}/api/chat",
                json={
                    "model": settings.OLLAMA_MODEL,
                    "messages": all_messages,
                    "stream": False
                }
            )
            data = response.json()
            return data.get("message", {}).get("content", "Ollama returned empty response")
    except Exception as e:
        return f"Ollama error: {str(e)}. Make sure Ollama is running at {settings.OLLAMA_BASE_URL}"

async def call_openai(messages: List[Dict], system_prompt: str = "") -> str:
    """Call OpenAI API."""
    try:
        import openai
        client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        all_messages = []
        if system_prompt:
            all_messages.append({"role": "system", "content": system_prompt})
        all_messages.extend(messages)

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=all_messages,
            max_tokens=2048,
            temperature=0.1
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"OpenAI error: {str(e)}"

def get_available_llms() -> List[Dict]:
    """Return list of available LLMs."""
    available = []

    if settings.GEMINI_API_KEY:
        available.append({"id": "gemini", "name": "Gemini 1.5 Flash", "provider": "Google", "status": "available"})
    else:
        available.append({"id": "gemini", "name": "Gemini 1.5 Flash", "provider": "Google", "status": "no_key"})

    if settings.GROQ_API_KEY:
        available.append({"id": "groq", "name": "Llama 3.1 (Groq)", "provider": "Groq", "status": "available"})
    else:
        available.append({"id": "groq", "name": "Llama 3.1 (Groq)", "provider": "Groq", "status": "no_key"})

    available.append({"id": "ollama", "name": f"Ollama ({settings.OLLAMA_MODEL})", "provider": "Local", "status": "check_running"})

    if settings.OPENAI_API_KEY:
        available.append({"id": "openai", "name": "GPT-4o Mini", "provider": "OpenAI", "status": "available"})

    return available
