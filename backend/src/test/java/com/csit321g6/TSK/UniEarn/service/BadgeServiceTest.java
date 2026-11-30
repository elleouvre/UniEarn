
package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.model.BadgeLevel;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for the badge level rule (BadgeService.computeLevel).
 * computeLevel does not use the database, so the service is created with null dependencies.
 *
 * Rule: BRONZE by default, SILVER at 3 gigs with average 4.0 or higher,
 * GOLD at 5 gigs with average 4.5 or higher.
 */
class BadgeServiceTest {

    private final BadgeService badgeService = new BadgeService(null, null, null, null);

    @Test
    void oneGigWithAverageFiveIsBronze() {
        assertEquals(BadgeLevel.BRONZE, badgeService.computeLevel(1, 5.0));
    }

    @Test
    void threeGigsWithAverageFourIsSilver() {
        assertEquals(BadgeLevel.SILVER, badgeService.computeLevel(3, 4.0));
    }

    @Test
    void threeGigsWithAverageThreePointNineIsBronze() {
        assertEquals(BadgeLevel.BRONZE, badgeService.computeLevel(3, 3.9));
    }

    @Test
    void fiveGigsWithAverageFourPointFiveIsGold() {
        assertEquals(BadgeLevel.GOLD, badgeService.computeLevel(5, 4.5));
    }

    @Test
    void fiveGigsWithAverageFourPointFourIsSilver() {
        assertEquals(BadgeLevel.SILVER, badgeService.computeLevel(5, 4.4));
    }

    @Test
    void twoGigsAreNotEnoughForSilverEvenWithPerfectAverage() {
        assertEquals(BadgeLevel.BRONZE, badgeService.computeLevel(2, 5.0));
    }

    @Test
    void fourGigsAreNotEnoughForGoldEvenWithHighAverage() {
        assertEquals(BadgeLevel.SILVER, badgeService.computeLevel(4, 4.9));
    }
}