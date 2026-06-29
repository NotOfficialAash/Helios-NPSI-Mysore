import streamlit as st
import random

usr_URL = st.text_input("Enter the URL of the website: ")
import requests
import json


def get_asin(url):
    pos = url.find("B0")
    asin = url[pos:pos+10]
    return asin 


def web_scrape(api_key, asin):
    # Define the payload data
    payload = {'api_key' : api_key, 'asin' : asin}

    # Webscrape amazon and returns JSON
    response = requests.get('https://api.scraperapi.com/structured/amazon/product', params=payload).json()

    # Filter out the required data
    result = {}
    result['name'] = response.get('name')
    result['package_dimensions'] = response.get('product_information', {}).get('package_dimensions')
    result["fabric"] = ""

    # Figure out fabrics used in the clothes
    fabric_list=["Cotton", "Acrylic", "Polyester", "Nylon", "Wool", "Viscose", "Elastane", "Linen", "Silk", "Hemp"]
    for field in ['small_description', 'full_description']:
        text = response.get(field, "")
        for i in fabric_list:
            if i in text and i not in result["fabric"]:
                result['fabric']=f'{result["fabric"]} {i}'
    
    # Return the scraped data to be used for calculations
    return result['name'], (result['package_dimensions'])[result['package_dimensions'].find(";")+2:], str(result['fabric'])


def main():
    # Read the API_KEY from the .env file
    with open("settings.env", "r") as file:
        for line in file:
            if line.startswith("API_KEY"):
                api_key = line.strip().split("=", 1) [1]

    url = usr_URL
    return web_scrape(api_key, get_asin(url))



    # This dictionary stores the emission factors of each of the materials
carbonmaterials = {
    "Cotton": 5.0, "Polyester": 9.5, "Nylon": 10.0, "Wool": 12.0,
    "Viscose": 5.0, "Acrylic": 7.5, "Elastane": 11.0, "Linen": 2.5,
    "Silk": 10.5, "Hemp": 2.0,"Spandex":11.0
}
#this dictionary stores the weightage of different types of water emissions in the synthesis of the materials
watermaterials = {
    "Cotton": {
        "green_water": 7000,
        "blue_water": 10000,
        "grey_water": 2500
    },
    "Polyester": {
        "green_water": 50,
        "blue_water": 150,
        "grey_water": 100
    },
    "Nylon": {
        "green_water": 60,
        "blue_water": 200,
        "grey_water": 150
    },
    "Wool": {
        "green_water": 3000,
        "blue_water": 5000,
        "grey_water": 1000
    },
    "Viscose": {
        "green_water": 1000,
        "blue_water": 3000,
        "grey_water": 1500
    },
    "Acrylic": {
        "green_water": 100,
        "blue_water": 300,
        "grey_water": 200
    },
    "Elastane": {
        "green_water": 80,
        "blue_water": 250,
        "grey_water": 150
    },
    "Linen": {
        "green_water": 2500,
        "blue_water": 1500,
        "grey_water": 500
    },
    "Silk": {
        "green_water": 2000,
        "blue_water": 4000,
        "grey_water": 1200
    },
    "Hemp": {
        "green_water": 3000,
        "blue_water": 1000,
        "grey_water": 300
    },
    "Elastane": {
        "green_water": 80,
        "blue_water": 250,
        "grey_water": 150
    }
}
#This dictionary shows us the weightage of the impact of different water types on emission during synthesis
water= {
    "green_water": 0.3,
    "blue_water": 1.5,
    "grey_water": 2.0
}
# This dictionary stores the approximated precise mileage of delivery vehicles
vehicles = {
    "Motorcycle (100-150cc)": 45,
    "Scooter (electric)": 80,
    "Small Van (e.g., Maruti Omni)": 15,
    "Mid-size Van (e.g., Tata Ace)": 14,
    "Pickup Truck (e.g., Mahindra Bolero Pickup)": 13,
    "Small Truck (e.g., Tata 407)": 8,
    "Medium Truck (e.g., Eicher Pro 1049)": 7,
    "Electric Van (e.g., Tata Ace EV)": 100,
    "Bicycle Delivery": float('inf'),
    "Three-Wheeler Cargo (e.g., Piaggio Ape)": 27,
    "Cargo Plane": 0.2
}
# Dictionary of fuel types and their CO₂ emissions per litre (kg CO₂e/L)
fuels = {
    "Petrol": 2.31,
    "Diesel": 2.68,
    "Electricity": 0.0,
    "Human-powered": 0.0,
    "Jet Fuel (Aviation Turbine Fuel)": 3.16
}
#database ends here
try:
    name, weight, x = main()
    #main calculations start here
    ounces=weight.split()
    weight=float(ounces[0])
    if ounces[1].lower()=="ounces":
        weight*=28.3495
    else:
        weight*=453.952
    #carbon emission
    def materialconstant(x):
        z = list(carbonmaterials.keys())
        y = list(carbonmaterials.values())
        L = x.split()
        L2 = []
        for b in range(len(L)):
            for i in range(len(y)):
                if L[b].lower() == z[i].lower():
                    L2.append(y[i])
        ab = 0
        if len(L2) > 1:
            for j in range(len(L2)):
                r = L2[j] / sum(L2)
                ab += L2[j] * r
        else:
            ab = L2[0]
        # ab is carbon emission factor of materials in KG
        return ab
    emission1 = materialconstant(x) * (weight / 1000)  

    #water emission
    #weightage takes the emission constant of different water types for a material and calculates the combined constant during synthesis
    def weightage(green,blue,grey):
        final=(green*0.3)+(blue*1.5)+(grey*2)
        return final
    #calculates final costant of combined constants of materials
    def weightages(x):
        k=x.split()
        v=list(watermaterials.keys())
        e=len(v)
        ball=[]
        for i in range(len(k)):
            for z in range(e):
                if k[i].lower()==v[z].lower():
                    t=list(list(watermaterials.values())[z].values())
                    ball.append(weightage(t[0],t[1],t[2]))
        return(ball)
    def WaterEmission(balls):
        res=0
        for i in range(len(balls)):
            res+=balls[i]*(balls[i]/sum(balls))
        return res
    FinalWaterEmission=(WaterEmission(weightages(x)))*(weight/1000)
    #Fuel emission
    def FuelConstant():
        p = random.uniform(50,1000)
        print("Enter Travel Distance in km: ",p)
        print()
        if p <= 10:
            mileage = vehicles["Bicycle Delivery"]
            fuel = fuels["Human-powered"]
        elif p <= 20:
            mileage = vehicles["Motorcycle (100-150cc)"]
            fuel = fuels["Petrol"]
        elif p <= 100:
            mileage = vehicles["Mid-size Van (e.g., Tata Ace)"]
            fuel = fuels["Diesel"]
        elif p <= 1000:
            mileage = vehicles["Medium Truck (e.g., Eicher Pro 1049)"]
            fuel = fuels["Diesel"]
        else:
            mileage = vehicles["Cargo Plane"]
            fuel = fuels["Jet Fuel (Aviation Turbine Fuel)"]
        return fuel * (p / mileage)

    emission2 = FuelConstant()

    st.write(f"Transport emissions (kg CO₂e): {emission2}")
    print()
    st.write(f"Material emissions (kg CO₂e): {emission1}")
    print()
    st.write("Water Emissions  (kg H₂Oe liter factor): ",FinalWaterEmission)
    print()
    print()
    Total = emission1 + emission2
    st.write(f"Total Carbon footprint: {Total:.2f} kg CO₂e")
    total1=FinalWaterEmission/100
    st.write("Total Water Footprint: ",total1,"kg H₂Oe")
    print()
    print()

    #sustainability scores
    WaterSus=round(total1)
    CarbonSus=round(Total)
    CScore=((50*CarbonSus)/500)
    st.write("Weight in grams",weight)
    if (100-WaterSus)>0 and (100-WaterSus)<100:
        st.write("Water Sustainability Score is",100-WaterSus)
    else:
        st.write("Water Margin too large")
    if (100-CScore)>0 and (100-CScore)<100:
        st.write("Carbon Sustainability Score is",100-CScore)
    else:
        st.write("Carbon Margin too large")
    print()
    if ((100-WaterSus)>0 and (100-WaterSus)<100) and (100-CScore)>0 and (100-CScore)<100:
        average=round(((100-CScore)+(100-WaterSus))/2)
    elif ((100-WaterSus)>0 and (100-WaterSus)<100):
        average=100-WaterSus
    elif (100-CScore)>0 and (100-CScore)<100:
        average=100-CScore
    else:
        average="Cannot be determined"
    st.write("Overall sustainability score is",average)
    print()
    print()


except ValueError as e:
    name, weight, x = main()
