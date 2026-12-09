package org.example.dillaride.core.contract

import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ContractModelsSerializationTest {
    private val json = Json

    @Test
    fun estimateFareResponseUsesContractJsonKeysAndIntegerFare() {
        val response = EstimateFareResponse(
            distanceMeters = 1_250,
            fareSantim = 2_000,
            fareConfigVersion = 3,
            pickupIssue = ZoneIssue(
                code = ZoneIssueCode.IN_RESTRICTED_ZONE,
                zoneName = "Market",
                suggestedMeetingPoints = listOf(
                    MeetingPoint(
                        id = "point-1",
                        name = "Main gate",
                        location = Location(lat = 6.4, lng = 38.3),
                        distanceMeters = 120
                    )
                )
            ),
            destinationIssue = null
        )

        val encoded = json.parseToJsonElement(json.encodeToString(response))
        val expected = json.parseToJsonElement(
            """{"distance_meters":1250,"fare_santim":2000,"fare_config_version":3,"pickup_issue":{"code":"IN_RESTRICTED_ZONE","zone_name":"Market","suggested_meeting_points":[{"id":"point-1","name":"Main gate","location":{"lat":6.4,"lng":38.3},"distance_meters":120}]},"destination_issue":null}"""
        )

        assertEquals(expected, encoded)
        assertFalse(encoded.jsonObject.getValue("fare_santim").jsonPrimitive.isString)
        assertEquals(2_000, encoded.jsonObject.getValue("fare_santim").jsonPrimitive.content.toInt())
    }

    @Test
    fun requestRideEncodesOptionalPreviousRideIdWithContractKey() {
        val request = requestRide(previousRideId = "ride-old")

        val encoded = json.parseToJsonElement(json.encodeToString(request))
        val expected = json.parseToJsonElement(
            """{"request_id":"request-1","pickup":{"lat":6.4,"lng":38.3,"address":"Pickup","meeting_point_id":"meeting-1"},"destination":{"lat":6.5,"lng":38.4,"address":"Destination"},"expected_fare_santim":2500,"previous_ride_id":"ride-old"}"""
        )

        assertEquals(expected, encoded)
        assertFalse(encoded.jsonObject.getValue("expected_fare_santim").jsonPrimitive.isString)
    }

    @Test
    fun requestRideDefaultsMissingPreviousRideIdToNullAndCanEncodeExplicitNull() {
        val request = requestRide(previousRideId = null)
        val encodedWithoutDefaults = json.parseToJsonElement(json.encodeToString(request))
        assertFalse(encodedWithoutDefaults.jsonObject.containsKey("previous_ride_id"))

        val includeDefaultsJson = Json { encodeDefaults = true }
        val encodedWithDefaults = includeDefaultsJson
            .parseToJsonElement(includeDefaultsJson.encodeToString(request))
        assertTrue(encodedWithDefaults.jsonObject.containsKey("previous_ride_id"))
        assertEquals(
            JsonNull,
            encodedWithDefaults.jsonObject.getValue("previous_ride_id")
        )

        val decoded = json.decodeFromString<RequestRideRequest>(
            """{"request_id":"request-1","pickup":{"lat":6.4,"lng":38.3,"address":"Pickup","meeting_point_id":"meeting-1"},"destination":{"lat":6.5,"lng":38.4,"address":"Destination"},"expected_fare_santim":2500}"""
        )
        assertEquals(request, decoded)
        assertEquals(null, decoded.previousRideId)
    }

    @Test
    fun rateDriverRequestUsesContractJsonKeys() {
        val request = RateDriverRequest(rideId = "ride-3", stars = 5)

        val encoded = json.parseToJsonElement(json.encodeToString(request))
        val expected = json.parseToJsonElement("""{"ride_id":"ride-3","stars":5}""")

        assertEquals(expected, encoded)
    }

    @Test
    fun offerStatusCancelledUsesContractEnumString() {
        val encoded = json.encodeToString(OfferStatus.CANCELLED)

        assertEquals("\"CANCELLED\"", encoded)
        assertEquals(OfferStatus.CANCELLED, json.decodeFromString<OfferStatus>(encoded))
    }

    @Test
    fun sectionTwoEnumsEncodeAndDecodeContractValues() {
        assertEnumValues(Role.serializer(), Role.values(), listOf("PASSENGER", "DRIVER", "ADMIN"))
        assertEnumValues(UserStatus.serializer(), UserStatus.values(), listOf("ACTIVE", "BLOCKED"))
        assertEnumValues(DriverApproval.serializer(), DriverApproval.values(), listOf("PENDING", "APPROVED", "REJECTED"))
        assertEnumValues(
            DriverAvailability.serializer(),
            DriverAvailability.values(),
            listOf("OFFLINE", "READY", "ON_RIDE", "PAYMENT_PENDING")
        )
        assertEnumValues(
            RideStatus.serializer(),
            RideStatus.values(),
            listOf(
                "REQUESTED",
                "SEARCHING",
                "DRIVER_ACCEPTED",
                "ARRIVED_AT_PICKUP",
                "IN_PROGRESS",
                "COMPLETED",
                "CANCELLED",
                "NO_DRIVER_FOUND",
                "EXPIRED"
            )
        )
        assertEnumValues(CancelledBy.serializer(), CancelledBy.values(), listOf("PASSENGER", "DRIVER", "ADMIN", "SYSTEM"))
        assertEnumValues(
            CancelReason.serializer(),
            CancelReason.values(),
            listOf("PASSENGER_CHANGED_MIND", "DRIVER_UNAVAILABLE", "PASSENGER_NO_SHOW", "SAFETY", "OTHER")
        )
        assertEnumValues(CompletedBy.serializer(), CompletedBy.values(), listOf("DRIVER", "PASSENGER"))
        assertEnumValues(
            PaymentStatus.serializer(),
            PaymentStatus.values(),
            listOf("PENDING_DRIVER_CONFIRMATION", "PAID", "DISPUTED")
        )
        assertEnumValues(DisputeType.serializer(), DisputeType.values(), listOf("PASSENGER_REPORT", "DRIVER_DIFFERENCE"))
        assertEnumValues(DisputeStatus.serializer(), DisputeStatus.values(), listOf("OPEN", "RESOLVED"))
        assertEnumValues(
            DisputeOutcome.serializer(),
            DisputeOutcome.values(),
            listOf("FULL_FARE_CONFIRMED", "REDUCED_FARE_CONFIRMED", "DRIVER_AT_FAULT")
        )
        assertEnumValues(StatementStatus.serializer(), StatementStatus.values(), listOf("UNPAID", "PAID"))
        assertEnumValues(ZoneType.serializer(), ZoneType.values(), listOf("AREA", "ROAD"))
        assertEnumValues(SosStatus.serializer(), SosStatus.values(), listOf("OPEN", "ACKNOWLEDGED", "RESOLVED"))
        assertEnumValues(SosRaisedBy.serializer(), SosRaisedBy.values(), listOf("PASSENGER", "DRIVER", "SYSTEM"))
        assertEnumValues(
            SosTrigger.serializer(),
            SosTrigger.values(),
            listOf("USER_BUTTON", "SAFETY_CHECK_NO_RESPONSE", "LONG_STOP", "DISCONNECT_TIMEOUT")
        )
        assertEnumValues(
            SosOutcome.serializer(),
            SosOutcome.values(),
            listOf("SAFE", "POLICE_CONTACTED", "AMBULANCE_CONTACTED", "FALSE_ALARM", "OTHER")
        )
    }

    private fun <T : Enum<T>> assertEnumValues(
        serializer: kotlinx.serialization.KSerializer<T>,
        values: Array<T>,
        expectedNames: List<String>
    ) {
        assertEquals(expectedNames, values.map { it.name })
        values.zip(expectedNames).forEach { (value, name) ->
            val encoded = json.encodeToString(serializer, value)
            assertEquals("\"$name\"", encoded)
            assertEquals(value, json.decodeFromString(serializer, encoded))
        }
    }

    @Test
    fun decodingRestoresRequestAndFareResponseValues() {
        val requestJson =
            """{"request_id":"request-2","pickup":{"lat":6.4,"lng":38.3,"address":"Start"},"destination":{"lat":6.5,"lng":38.4,"address":"End"},"expected_fare_santim":3500,"previous_ride_id":"ride-previous"}"""
        val decodedRequest = json.decodeFromString<RequestRideRequest>(requestJson)

        assertEquals("request-2", decodedRequest.requestId)
        assertEquals("ride-previous", decodedRequest.previousRideId)
        assertEquals(3_500, decodedRequest.expectedFareSantim)
        assertEquals(null, decodedRequest.pickup.meetingPointId)

        val responseJson = """{"ride_id":"ride-2","fare_santim":3500}"""
        val decodedResponse = json.decodeFromString<RequestRideResponse>(responseJson)

        assertEquals(RequestRideResponse(rideId = "ride-2", fareSantim = 3_500), decodedResponse)
    }

    private fun requestRide(previousRideId: String?) = RequestRideRequest(
        requestId = "request-1",
        pickup = RideLocation(
            lat = 6.4,
            lng = 38.3,
            address = "Pickup",
            meetingPointId = "meeting-1"
        ),
        destination = RideLocation(
            lat = 6.5,
            lng = 38.4,
            address = "Destination"
        ),
        expectedFareSantim = 2_500,
        previousRideId = previousRideId
    )
}
