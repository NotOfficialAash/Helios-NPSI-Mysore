import axios from 'axios';
import fs from 'fs';

function getAsin(url) {
    const pos = url.indexOf("B0");
    const asin = url.substring(pos, pos + 10);
    return asin;
}

async function webScrape(apiKey, asin) {
    // Define the payload data
    const payload = { api_key: apiKey, asin: asin };

    // Webscrape amazon and returns JSON
    const response = await axios.get('https://api.scraperapi.com/structured/amazon/product', { params: payload });
    const data = response.data;

    // Filter out the required data
    const result = {};
    result['name'] = data.name;
    result['package_dimensions'] = data.product_information?.package_dimensions;
    result["fabric"] = "";

    // Figure out fabrics used in the clothes
    const fabricList = ["Cotton", "Acrylic", "Polyester", "Nylon", "Wool", "Viscose", "Elastane", "Linen", "Silk", "Hemp"];
    for (const field of ['small_description', 'full_description']) {
        const text = data[field] || "";
        for (const fabric of fabricList) {
            if (text.includes(fabric) && !result["fabric"].includes(fabric)) {
                result['fabric'] += ` ${fabric}`;
            }
        }
    }

    // Return the scraped data to be used for calculations
    return result['name'], result['package_dimensions'].substring(result['package_dimensions'].indexOf(";") + 2), String(result['fabric']);
}

async function main() {
    // Read the API_KEY from the .env file
    const data = fs.readFileSync("settings.env", "utf8");
    const lines = data.split('\n');
    let apiKey;
    for (const line of lines) {
        if (line.startsWith("API_KEY")) {
            apiKey = line.trim().split("=", 1)[1];
        }
    }

    const url = "https://www.amazon.com/Fruit-Loom-Mens-Tucked-T-Shirt/dp/B00W66LQFO/ref=sr_1_5?dib=eyJ2IjoiMSJ9.gYNtHunUC7rkyiJOggT3DDW9RFZ1j71ZyXuKsQ58Nsaaif8z791PjFdLTKPqJIcbeDXO9Frr2rRwZzjXu0srkWphT0XSr0k84ne_oj-SiRtjYEBbI1aNNT9fVJec7zHwJz1K_kvd0qFchWs6uz8M3u1GsYVgcOPU3RtVduICXVmLPDZ7Pqlwn-HiZaIJqKJFrKXfIaDbWceWTQBMwLjkzt0dNHxAbHZouBPQH0JH8hiFxEuEkGnPO4uZ_FQeDSRegHnrYk7bnEEMvG-2hczXTcdKOZLaxHRnCRTZV5MTywU.OlrAGjL6S4hrpavRFF0gEcKQ1eITR9KJLGgOUBs3fOY&dib_tag=se&keywords=tshirts+men&qid=1752174565&sr=8-5";
    return webScrape(apiKey, getAsin(url));
}

// Emission factors are obtained using scientific, data-driven lifecycle assessments that analyze emissions across all stages of production, standardized through international methodologies. They aim to provide a reliable estimate of environmental impact per unit of material. I researched emission factors from reliable databases like the Higg MSI and Ecoinvent, as well as peer-reviewed lifecycle assessments (LCAs) from scientific literature. These sources provide average CO₂-equivalent emissions per kg of material based on full cradle-to-gate analysis.

const carbonMaterials = {
    "Cotton": 5.0, "Polyester": 9.5, "Nylon": 10.0, "Wool": 12.0,
    "Viscose": 5.0, "Acrylic": 7.5, "Elastane": 11.0, "Linen": 2.5,
    "Silk": 10.5, "Hemp": 2.0, "Spandex": 11.0
};

// This object stores the weightage of different types of water emissions in the synthesis of the materials
const waterMaterials = {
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
    }
};

const water = {
    "green_water": 0.3,
    "blue_water": 1.5,
    "grey_water": 2.0
};

const vehicles = {
    "Motorcycle (100-150cc)": 45,
    "Scooter (electric)": 80,
    "Small Van (e.g., Maruti Omni)": 15,
    "Mid-size Van (e.g., Tata Ace)": 14,
    "Pickup Truck (e.g., Mahindra Bolero Pickup)": 13,
    "Small Truck (e.g., Tata 407)": 8,
    "Medium Truck (e.g., Eicher Pro 1049)": 7,
    "Electric Van (e.g., Tata Ace EV)": 100,
    "Bicycle Delivery": Infinity,
    "Three-Wheeler Cargo (e.g., Piaggio Ape)": 27,
    "Cargo Plane": 0.2
};

const fuels = {
    "Petrol": 2.31,
    "Diesel": 2.68,
    "Electricity": 0.0,
    "Human-powered": 0.0,
    "Jet Fuel (Aviation Turbine Fuel)": 3.16
};

// Assuming main() returns an object with name, weight, and materials
const { name, weight, materials } = main();

// Main calculations start here
let ounces = weight.split(" ");
weight = parseFloat(ounces[0]);
if (ounces[1].toLowerCase() === "ounces") {
    weight *= 28.3495;
} else {
    weight *= 453.952;
}
let x = materials;

// Carbon emission
function materialConstant(x) {
    let z = Object.keys(carbonMaterials);
    let y = Object.values(carbonMaterials).map(material => Object.values(material).reduce((a, b) => a + b, 0));
    let L = x.split(" ");
    let L2 = [];
    for (let b = 0; b < L.length; b++) {
        for (let i = 0; i < y.length; i++) {
            if (L[b].toLowerCase() === z[i].toLowerCase()) {
                L2.push(y[i]);
            }
        }
    }
    let ab = 0;
    if (L2.length > 1) {
        for (let j = 0; j < L2.length; j++) {
            let r = L2[j] / L2.reduce((a, b) => a + b, 0);
            ab += L2[j] * r;
        }
    } else {
        ab = L2[0];
    }
    // ab is carbon emission factor of materials in KG
    return ab;
}

let emission1 = materialConstant(x) * (weight / 1000);

function weightage(green, blue, grey) {
    return (green * 0.3) + (blue * 1.5) + (grey * 2);
}

function weightages(x) {
    const k = x.split(" ");
    const v = Object.keys(watermaterials);
    const e = v.length;
    const ball = [];
    for (let i = 0; i < k.length; i++) {
        for (let z = 0; z < e; z++) {
            if (k[i].toLowerCase() === v[z].toLowerCase()) {
                const t = Object.values(watermaterials[v[z]]);
                ball.push(weightage(t[0], t[1], t[2]));
            }
        }
    }
    return ball;
}

function WaterEmission(balls) {
    let res = 0;
    const sumBalls = balls.reduce((a, b) => a + b, 0);
    for (let i = 0; i < balls.length; i++) {
        res += balls[i] * (balls[i] / sumBalls);
    }
    return res;
}

const FinalWaterEmission = (WaterEmission(weightages(x))) * (weight / 1000);

function FuelConstant() {
    const p = Math.random() * (1000 - 50) + 50;
    console.log("Enter Travel Distance in km: ", p);
    console.log();
    let mileage, fuel;
    if (p <= 10) {
        mileage = vehicles["Bicycle Delivery"];
        fuel = fuels["Human-powered"];
    } else if (p <= 20) {
        mileage = vehicles["Motorcycle (100-150cc)"];
        fuel = fuels["Petrol"];
    } else if (p <= 100) {
        mileage = vehicles["Mid-size Van (e.g., Tata Ace)"];
        fuel = fuels["Diesel"];
    } else if (p <= 1000) {
        mileage = vehicles["Medium Truck (e.g., Eicher Pro 1049)"];
        fuel = fuels["Diesel"];
    } else {
        mileage = vehicles["Cargo Plane"];
        fuel = fuels["Jet Fuel (Aviation Turbine Fuel)"];
    }
    return fuel * (p / mileage);
}

const emission2 = FuelConstant();
console.log(`Transport emissions (kg CO₂e): ${emission2}`);
console.log();
console.log(`Material emissions (kg CO₂e): ${emission1}`);
console.log();
console.log("Water Emissions  (kg H₂Oe liter factor): ", FinalWaterEmission);
console.log();
console.log();

const Total = emission1 + emission2;
console.log(`Total Carbon footprint: ${Total.toFixed(2)} kg CO₂e`);
const total1 = FinalWaterEmission / 100;
console.log("Total Water Footprint: ", total1, "kg H₂Oe");
console.log();
console.log();

// sustainability scores
const WaterSus = Math.round(total1);
const CarbonSus = Math.round(Total);
const CScore = ((50 * CarbonSus) / 500);
console.log("Weight in grams", weight);
if ((100 - WaterSus) > 0 && (100 - WaterSus) < 100) {
    console.log("Water Sustainability Score is", 100 - WaterSus);
} else {
    console.log("Water Margin too large");
}
if ((100 - CScore) > 0 && (100 - CScore) < 100) {
    console.log("Carbon Sustainability Score is", 100 - CScore);
} else {
    console.log("Carbon Margin too large");
}
console.log();
let average;
if ((100 - WaterSus) > 0 && (100 - WaterSus) < 100 && (100 - CScore) > 0 && (100 - CScore) < 100) {
    average = Math.round(((100 - CScore) + (100 - WaterSus)) / 2);
} else if ((100 - WaterSus) > 0 && (100 - WaterSus) < 100) {
    average = 100 - WaterSus;
} else if ((100 - CScore) > 0 && (100 - CScore) < 100) {
    average = 100 - CScore;
} else {
    average = "Cannot be determined";
}
console.log("Overall sustainability score is", average);
console.log();
console.log();