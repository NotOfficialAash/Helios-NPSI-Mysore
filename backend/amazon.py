"""
================================================================================
Application: Ecosis
File: amazon.py
Author(s):
    - Aashrith Srinivasa.
    - Niranth Kumar Gowda.
Description:
    Extracts Amazon product details including ASIN, TLD, materials, and weight.
    Fetches data via a structured API and logs errors for invalid requests.
================================================================================
"""



import re
import sys
import json
import logging as log

import requests


log.basicConfig(
    level=log.INFO,
    format="%(asctime)s // %(levelname)s [%(filename)s] :: %(message)s"
)


file_path = "database.json"
api_http_codes = {
    200 : "Successful response.",
    400 : "Bad request. Please check your request structure.",
    403 : "You have used up all your API credits.",
    404 : "Requested page does not exist.",
    410 : "Requested page is no longer available.",
    429 : "You are sending requests too fast, and exceeding your concurrency limit.", 
    500 : "After retrying for 70 seconds, the API was unable to receive a successful response."
}


try:
    with open(file_path, "r") as file:
        data = json.load(file)
        material_list = list(data.get("carbonmaterials", None))
        log.info("List of materials loaded.")

except FileNotFoundError:
    log.error(f"Database file not found: {file_path}")
    sys.exit(1)

except PermissionError:
    log.error(f"Permission denied while accessing the file: {file_path}")
    sys.exit(1)

except UnicodeDecodeError:
    log.error(f"File {file_path} is not Unicode Encoded.")
    sys.exit(1)

except json.JSONDecodeError:
    log.error(f"Invalid JSON format in file: {file_path}")
    sys.exit(1)

except AttributeError:
    log.error(f"Invalid JSON structure: root element should be a object (dict). Check file: {file_path}")
    sys.exit(1)

except TypeError:
    log.error(f"'carbonmaterials' key not found or is null in the database. Check file: {file_path}")
    sys.exit(1)

except Exception as e:
    log.error(f"Unexpected Exception Occured while opening the database file: {e}")
    sys.exit(1)


def get_payload_info(url : str) -> tuple[str, str] | None:
    if not isinstance(url, str):
        log.error("Invalid input: URL must be a string")
        return None    

    try:
        asin_pattern = re.compile(r'(B0[A-Z0-9]{8})', re.I)
        asin_match = asin_pattern.search(url)

        if not asin_match:
            log.error("Invalid URL: ASIN Not Found")
            return None

        asin = asin_match.group(1)

        tld_pattern = re.compile(r'amazon\.(com|co\.uk|ca|de|es|fr|it|in|cn|com\.sg|com\.mx|ae|com\.br|nl|com\.au|com\.tr|sa|se|pl)', re.I)
        tld_match = tld_pattern.search(url)

        if not tld_match:
            log.error("Invalid URL: Amazon TLD not recognized")
            return None

        tld = tld_match.group(1).lower()

        return asin, tld
    
    except re.error as e:
        log.error(f"Regex pattern error in get_payload_info(): {e}")
        return None
    
    except Exception as e:
        log.error(f"Unexpected exception occured while parsing URL in get_payload_info(): {e}")
        return None


def get_materials(raw_text : str) -> dict | None:
    found_materials = {}

    try:
        # Everything lowercased for consistency
        raw_text_lower = raw_text.lower()

        # Normalize separators for consistency in identifying multiple materials
        # Replace + and spaces with commas. And get rid of multiple spaces
        normalized_text = re.sub(r'\s*\+\s*', ',', raw_text_lower)
        normalized_text = re.sub(r'\s{2,}', ' ', normalized_text)

        for mat in material_list:
            # Match % composition of materials, if present before the material, separated by space or nothing
            pattern = re.compile(r'(\d+%?\s*)?(' + re.escape(mat) + r')', re.I)
            matches = pattern.findall(normalized_text)

            if matches:
                for match in matches:
                    percent = match[0].strip() if match[0] else None
                    mat_name = mat.lower()

                    # Percentage composition is given
                    if percent:
                        percent_value = float(percent.replace("%", "").strip())
                        found_materials[mat_name] = percent_value

                    # Only material name is given
                    else:
                        # Only set to None if material is not already stored with a percentage
                        if mat_name not in found_materials:
                            found_materials[mat_name] = None
    
    except AttributeError:
        log.error("Invalid HTTP Body: HTTP body should be a string only.")
        return None
    
    except TypeError:
        log.error("Invalid Iterable List: must be a iterable and contain string type only.")
        return None
    
    except ValueError:
        log.error("Invalid percentage format found. Cannot convert to float.")
        return None
    
    except re.error as e:
        log.error(f"Regex pattern error in get_materials(): {e}")
        return None

    return found_materials


def get_weight(raw_text : str) -> float | None:
    try:
        weight_pattern = re.compile(r'([\d.]+)\s*(ounces|grams|pounds|kilograms|kg|g|oz|lbs)', re.I)
        matches = weight_pattern.search(raw_text)

        if matches:
            try:
                number = float(matches.group(1))

            except ValueError:
                log.error(f"Invalid numeric value for weight in text: {matches.group(1)}")
                return None
            
            unit = matches.group(2).lower()

            if unit in ['grams', 'g']:
                number /= 1000
            elif unit in ['ounces', 'oz']:
                number *= 0.0283495
            elif unit in ['pounds', 'lbs']:
                number *= 0.453592

            return number

        else:
            return None
    
    except AttributeError:
        log.error("Invalid HTTP Body: HTTP body should be a string only.")
        return None
    
    except re.error as e:
        log.error(f"Regex pattern error in get_weight(): {e}")
        return None


def get_product_info(api_key : str, url : str) -> tuple[dict | None, float | None]:
    try:
        if not isinstance(api_key, str) or not isinstance(url, str):
            log.error("API key and URL must be strings.")
            sys.exit(1)

        payload_info = get_payload_info(url)
        if payload_info is None:
            log.error("Failed to extract ASIN and TLD from URL.")
            sys.exit(1)

        asin, tld = payload_info

        payload = {'api_key' : api_key, 'asin' : asin, 'tld' : tld}
        try:
            raw_response = requests.get(url="https://api.scraperapi.com/structured/amazon/product", params=payload)
        
        except requests.exceptions.RequestException as e:
            log.error(f"Failed to connect to API: {e}")
            sys.exit(1)

        if raw_response.status_code != 200:
            log.error(api_http_codes.get(raw_response.status_code, "Unknown API Error"))
            sys.exit(1)

        materials = get_materials(raw_response.text)
        weight = get_weight(raw_response.text)

        return materials, weight
    
    except Exception as e:
        log.error(f"Unexpected exception occuerd in get_product_info(): {e}")
        sys.exit(1)


if __name__ == "__main__":
    api_key = input("API Key: ")
    url = input("Amazon Product URL: ")

    info = get_product_info(api_key, url)
    print("Product Details: \n", info)
