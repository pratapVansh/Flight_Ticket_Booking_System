# FlightRead


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **int** |  | 
**code** | **str** |  | 
**total_seats** | **int** |  | 
**available_seats** | **int** |  | 
**details** | [**FlightDetailsRead**](FlightDetailsRead.md) |  | 
**seat_columns** | **List[List[str]]** |  | 
**taken_seats** | **List[str]** |  | 

## Example

```python
from flight_sdk.models.flight_read import FlightRead

# TODO update the JSON string below
json = "{}"
# create an instance of FlightRead from a JSON string
flight_read_instance = FlightRead.from_json(json)
# print the JSON string representation of the object
print(FlightRead.to_json())

# convert the object into a dict
flight_read_dict = flight_read_instance.to_dict()
# create an instance of FlightRead from a dict
flight_read_from_dict = FlightRead.from_dict(flight_read_dict)
```
[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)


