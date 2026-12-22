<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const {
  students,
  total,
  average,
  passedCount,
  failedCount,
  bestStudent,
  loading,
  loaded,
} = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <h4 class="q-mt-none">Управление студентами</h4>

    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded">Данные ещё не загружены.</div>
    <div v-else>
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Всего студентов</div>
              <div class="text-h5">{{ total }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Средний балл</div>
              <div class="text-h5">{{ average }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Сдали / Не сдали</div>
              <div class="text-h5">{{ passedCount }} / {{ failedCount }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Лучший студент</div>
              <div class="text-subtitle1" v-if="bestStudent">
                {{ bestStudent.name }} ({{ bestStudent.grade }})
              </div>
              <div class="text-subtitle1 text-grey" v-else>Нет данных</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-list bordered separator>
        <q-item
          v-for="student in students"
          :key="student.id"
          clickable
          v-ripple
          :to="{ name: 'student', params: { id: student.id } }"
        >
          <q-item-section>{{ student.name }}</q-item-section>
          <q-item-section side>{{ student.grade }}</q-item-section>
        </q-item>
      </q-list>

      <q-btn
        class="q-mt-md"
        color="primary"
        label="К таблице"
        :to="{ name: 'students' }"
      />
    </div>
  </q-page>
</template>
