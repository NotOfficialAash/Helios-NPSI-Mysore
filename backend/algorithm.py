import json
import logging as log

try:
    with open("materials.json", "r") as file:
        data = json.load(file)

        carbonmaterials = data.get("carbonmaterials", None)
        watermaterials = data.get("watermaterials", None)
        water = data.get("water", None)
        vehicles = data.get("vehicles", None)
        fuels = data.get("fuels", None)

except json.JSONDecodeError:
    log.error("Invalid JSON Document")

except UnicodeDecodeError:
    log.error("Invalid encoding format. JSON file should be Unicode encoded")

except Exception:
    log.exception("Unexpected exception occured")




def carbonEmissions(prod_materials : list):
    result = 0

    for material in prod_materials:
        if material in carbonmaterials:
            result = carbonmaterials[material] / sum(list(carb))