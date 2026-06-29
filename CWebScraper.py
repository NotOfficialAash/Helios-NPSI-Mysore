import requests
import json


def web_scrape(api_key, asin):
    # Define the payload data
    payload = {'api_key' : api_key, 'asin' : asin}

    # Webscrape amazon and returns JSON
    response = requests.get('https://api.scraperapi.com/structured/amazon/product', params=payload).json()

    # Filter out the required data
    result = {}
    result['name'] = response.get('name')
    result['package_dimensions'] = response.get('product_information', {}).get('package_dimensions')
    result["fabric"] = set()

    # Figure out fabrics used in the clothes
    fabric_list=["Cotton", "Acrylic", "Polyester", "Nylon", "Wool", "Viscose", "Elastane", "Linen", "Silk", "Hemp"]
    for field in ['small_description', 'full_description']:
        text = response.get(field, "")
        for i in fabric_list:
            if i in text:
                result['fabric'].add(i)
    
    # Return the scraped data to be used for calculations
    return result['name'], (result['package_dimensions'])[result['package_dimensions'].find(";")+2:], result['fabric']


def main():
    # Read the API_KEY from the .env file
    with open("settings.env", "r") as file:
        for line in file:
            if line.startswith("API_KEY"):
                api_key = line.strip().split("=", 1) [1]

    product_name, product_weight, product_materials = web_scrape(api_key, )


if __name__ == "__main__":
    main()