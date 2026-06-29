while (true) {
    // Emission factors are obtained using scientific, data-driven lifecycle assessments that analyze emissions across all stages of production, standardized through international methodologies. They aim to provide a reliable estimate of environmental impact per unit of material. I researched emission factors from reliable databases like the Higg MSI and Ecoinvent, as well as peer-reviewed lifecycle assessments (LCAs) from scientific literature. These sources provide average CO₂-equivalent emissions per kg of material based on full cradle-to-gate analysis.

    // This dictionary stores the emission factors of each of the materials
    const carbonMaterials = {
        "Cotton": 5.0, "Polyester": 9.5, "Nylon": 10.0, "Wool": 12.0,
        "Viscose": 5.0, "Acrylic": 7.5, "Elastane": 11.0, "Linen": 2.5,
        "Silk": 10.5, "Hemp": 2.0
    };

    // This dictionary stores the weightage of different types of water emissions in the synthesis of the materials
    const waterMaterials = {
        "Cotton": { "green_water": 7000, "blue_water": 10000, "grey_water": 2500 },
        "Polyester": { "green_water": 50, "blue_water": 150, "grey_water": 100 },
        "Nylon": { "green_water": 60, "blue_water": 200, "grey_water": 150 },
        "Wool": { "green_water": 3000, "blue_water": 5000, "grey_water": 1000 },
        "Viscose": { "green_water": 1000, "blue_water": 3000, "grey_water": 1500 },
        "Acrylic": { "green_water": 100, "blue_water": 300, "grey_water": 200 },
        "Elastane": { "green_water": 80, "blue_water": 250, "grey_water": 150 },
        "Linen": { "green_water": 2500, "blue_water": 1500, "grey_water": 500 },
        "Silk": { "green_water": 2000, "blue_water": 4000, "grey_water": 1200 },
        "Hemp": { "green_water": 3000, "blue_water": 1000, "grey_water": 300 }
    };

    // This dictionary shows us the weightage of the impact of different water types on emission during synthesis
    const water = {
        "green_water": 0.3,
        "blue_water": 1.5,
        "grey_water": 2.0
    };

    // This dictionary stores the approximated precise mileage of delivery vehicles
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

    // Dictionary of fuel types and their CO₂ emissions per litre (kg CO₂e/L)
    const fuels = {
        "Petrol": 2.31,
        "Diesel": 2.68,
        "Electricity": 0.0,
        "Human-powered": 0.0,
        "Jet Fuel (Aviation Turbine Fuel)": 3.16
    };

    // Main calculations start here
    const weight = parseFloat(prompt("Enter Weight of Product in grams: "));
    const x = prompt("Enter Material(s): ");

    // Carbon emission
    function materialConstant(x) {
        const keys = Object.keys(carbonMaterials);
        const values = Object.values(carbonMaterials);
        const L = x.split(" ");
        const L2 = [];

        for (let b = 0; b < L.length; b++) {
            for (let i = 0; i < values.length; i++) {
                if (L[b].toLowerCase() === keys[i].toLowerCase()) {
                    L2.push(values[i]);
                }
            }
        }

        let ab = 0;
        if (L2.length > 1) {
            for (let j = 0; j < L2.length; j++) {
                const r = L2[j] / L2.reduce((a, b) => a + b, 0);
                ab += L2[j] * r;
            }
        } else {
            ab = L2[0];
        }
        // ab is carbon emission factor of materials in KG
        return ab;
    }

    const emission1 = materialConstant(x) * (weight / 1000);

    // Water emission
    // Weightage takes the emission constant of different water types for a material and calculates the combined constant during synthesis
    function weightage(green, blue, grey) {
        return (green * 0.3) + (blue * 1.5) + (grey * 2);
    }

    // Calculates final constant of combined constants of materials
    function weightages(x) {
        const k = x.split(" ");
        const v = Object.keys(waterMaterials);
        const ball = [];

        for (let i = 0; i < k.length; i++) {
            for (let z = 0; z < v.length; z++) {
                if (k[i].toLowerCase() === v[z].toLowerCase()) {
                    const t = Object.values(waterMaterials[v[z]]);
                    ball.push(weightage(t[0], t[1], t[2]));
                }
            }
        }
        return ball;
    }

    function waterEmission(balls) {
        return balls.reduce((res, ball) => res + (ball * (ball / balls.reduce((a, b) => a + b, 0))), 0);
    }

    const finalWaterEmission = waterEmission(weightages(x)) * (weight / 1000);

    // Fuel emission
    function fuelConstant() {
        const p = parseFloat(prompt("Enter Travel Distance in km: "));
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

    const emission2 = fuelConstant();
    console.log(`Transport emissions (kg CO₂e): ${emission2}`);
    console.log();
    console.log(`Material emissions (kg CO₂e): ${emission1}`);
    console.log();
    console.log(`Water Emissions  (kg H₂Oe liter factor): ${finalWaterEmission}`);
    console.log();
    console.log();

    const total = emission1 + emission2;
    console.log(`Total Carbon footprint: ${total.toFixed(2)} kg CO₂e`);
    const total1 = finalWaterEmission / 100;
    console.log(`Total Water Footprint: ${total1} kg H₂Oe`);
    console.log();
    console.log();

    // Sustainability scores
    const waterSus = Math.round(total1);
    const carbonSus = Math.round(total);
    const cScore = ((50 * carbonSus) / 500);
    console.log(`Water Sustainability Score is ${100 - waterSus}`);
    console.log(`Carbon Sustainability Score is ${100 - cScore}`);
    console.log();
    console.log();
}