import logging as log

import fastapi

import amazon
import algorithm


log.basicConfig(
    level=log.INFO,
    format="%(asctime)s // %(levelname)s [%(filename)s] :: %(message)s"
)


app = fastapi.FastAPI()

@app.post("/getscore")
async def get_url(request : fastapi.Request):
    data = await request.json()

