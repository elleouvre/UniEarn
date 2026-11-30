package com.csit321g6.TSK.UniEarn.model;

import org.junit.jupiter.api.Test;

import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Unit tests for ClassSchedule.overlaps(start, end).
 * The class used in every test runs from 08:00 to 10:00.
 * (The day of the week is compared by the caller, so it is not part of this method.)
 */
class ClassScheduleTest {

    private ClassSchedule classFrom8To10() {
        ClassSchedule c = new ClassSchedule();
        c.setStartTime(LocalTime.of(8, 0));
        c.setEndTime(LocalTime.of(10, 0));
        return c;
    }

    @Test
    void partlyOverlappingTimesOverlap() {
        assertTrue(classFrom8To10().overlaps(LocalTime.of(9, 0), LocalTime.of(11, 0)));
    }

    @Test
    void timeFullyInsideTheClassOverlaps() {
        assertTrue(classFrom8To10().overlaps(LocalTime.of(8, 30), LocalTime.of(9, 30)));
    }

    @Test
    void timeThatCoversTheWholeClassOverlaps() {
        assertTrue(classFrom8To10().overlaps(LocalTime.of(7, 0), LocalTime.of(11, 0)));
    }

    @Test
    void sameTimesOverlap() {
        assertTrue(classFrom8To10().overlaps(LocalTime.of(8, 0), LocalTime.of(10, 0)));
    }

    @Test
    void backToBackAfterTheClassDoesNotOverlap() {
        assertFalse(classFrom8To10().overlaps(LocalTime.of(10, 0), LocalTime.of(12, 0)));
    }

    @Test
    void backToBackBeforeTheClassDoesNotOverlap() {
        assertFalse(classFrom8To10().overlaps(LocalTime.of(6, 0), LocalTime.of(8, 0)));
    }

    @Test
    void completelyDifferentTimesDoNotOverlap() {
        assertFalse(classFrom8To10().overlaps(LocalTime.of(13, 0), LocalTime.of(15, 0)));
    }
}