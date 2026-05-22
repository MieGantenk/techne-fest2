from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

class GameState(BaseModel):
    coins: int = 100
    co2: int = 0
    
    # Jumlah Bangunan
    servers: int = 0
    data_centers: int = 0
    solar_panels: int = 0
    wind_turbines: int = 0
    
    # Harga Bangunan
    server_cost: int = 50
    data_center_cost: int = 500
    solar_cost: int = 150
    wind_cost: int = 800
    
    # Level Bangunan (Masing-masing)
    server_level: int = 1
    dc_level: int = 1
    solar_level: int = 1
    wind_level: int = 1
    
    # Harga Upgrade
    server_up_cost: int = 300
    dc_up_cost: int = 1000
    solar_up_cost: int = 400
    wind_up_cost: int = 1500

    # Indikator Rate Karbon
    co2_gen_rate: int = 0
    co2_red_rate: int = 0

state = GameState()

@app.get("/api/state")
def get_state():
    return state

@app.post("/api/tick")
def game_tick():
    global state
    
    # Produksi Koin (dipengaruhi level spesifik)
    state.coins += (state.servers * 5 * state.server_level)
    state.coins += (state.data_centers * 60 * state.dc_level)
    
    # Kalkulasi Rate CO2
    state.co2_gen_rate = (state.servers * 10) + (state.data_centers * 80)
    state.co2_red_rate = (state.solar_panels * 15 * state.solar_level) + (state.wind_turbines * 100 * state.wind_level)
    
    # Aplikasi ke total CO2
    state.co2 = max(0, state.co2 + state.co2_gen_rate - state.co2_red_rate)
    return state

@app.post("/api/buy/{item_type}")
def buy_item(item_type: str):
    global state
    if item_type == "server" and state.coins >= state.server_cost:
        state.coins -= state.server_cost
        state.servers += 1
        state.server_cost = int(state.server_cost * 1.3)
    elif item_type == "data_center" and state.coins >= state.data_center_cost:
        state.coins -= state.data_center_cost
        state.data_centers += 1
        state.data_center_cost = int(state.data_center_cost * 1.4)
    elif item_type == "solar" and state.coins >= state.solar_cost:
        state.coins -= state.solar_cost
        state.solar_panels += 1
        state.solar_cost = int(state.solar_cost * 1.4)
    elif item_type == "wind" and state.coins >= state.wind_cost:
        state.coins -= state.wind_cost
        state.wind_turbines += 1
        state.wind_cost = int(state.wind_cost * 1.5)
    return state

@app.post("/api/upgrade/{upgrade_type}")
def upgrade_item(upgrade_type: str):
    global state
    if upgrade_type == "server" and state.coins >= state.server_up_cost:
        state.coins -= state.server_up_cost
        state.server_level += 1
        state.server_up_cost = int(state.server_up_cost * 2.5)
    elif upgrade_type == "data_center" and state.coins >= state.dc_up_cost:
        state.coins -= state.dc_up_cost
        state.dc_level += 1
        state.dc_up_cost = int(state.dc_up_cost * 2.5)
    elif upgrade_type == "solar" and state.coins >= state.solar_up_cost:
        state.coins -= state.solar_up_cost
        state.solar_level += 1
        state.solar_up_cost = int(state.solar_up_cost * 2.5)
    elif upgrade_type == "wind" and state.coins >= state.wind_up_cost:
        state.coins -= state.wind_up_cost
        state.wind_level += 1
        state.wind_up_cost = int(state.wind_up_cost * 2.5)
    return state

@app.post("/api/reset")
def reset_game():
    global state
    state = GameState()
    return state