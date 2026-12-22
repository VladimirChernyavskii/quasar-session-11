<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()
const store = useStudentsStore()
const { students, average, loading, saving, busy, loaded } = storeToRefs(store)

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'enrollmentStatus',
    label: 'Статус обучения',
    field: 'status',
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

function enrollmentLabel(status) {
  return (
    { active: 'Активен', leave: 'Академический отпуск', expelled: 'Отчислен' }[status] ||
    'Активен'
  )
}

function enrollmentColor(status) {
  return { active: 'positive', leave: 'warning', expelled: 'negative' }[status] || 'positive'
}

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const filteredStudents = computed(() => {
  const query = filter.value.trim().toLowerCase()
  if (!query) return students.value
  return students.value.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      (s.group || '').toLowerCase().includes(query)
  )
})

const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)
  if (!ok) {
    $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    return
  }
  selected.value = []
  dialogOpen.value = false
  $q.notify({ type: 'positive', message: 'Данные сохранены' })
}

function confirmDelete(row) {
  confirmIds([row.id])
}

function confirmDeleteSelected() {
  confirmIds(selected.value.map((s) => s.id))
}

function confirmIds(ids) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже',
    })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-gutter-sm q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-space />
      <q-badge color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <div v-if="!$q.screen.gt.sm" class="row items-center q-gutter-sm q-mb-md">
      <q-input
        v-model="filter"
        dense
        outlined
        debounce="300"
        placeholder="Поиск"
        class="col"
      >
        <template #append>
          <q-icon name="search" />
        </template>
      </q-input>
      <q-btn
        flat
        round
        icon="refresh"
        aria-label="Обновить"
        :disable="busy"
        @click="store.loadStudents()"
      />
      <q-btn
        color="primary"
        icon="add"
        :label="$q.screen.xs ? undefined : 'Добавить'"
        :round="$q.screen.xs"
        aria-label="Добавить"
        :disable="busy || !loaded"
        @click="openAdd"
      />
    </div>

    <q-table
      v-if="$q.screen.gt.sm"
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
      flat
      bordered
    >
      <template #top-right>
        <q-btn
          flat
          icon="refresh"
          aria-label="Обновить"
          :disable="busy"
          @click="selected = []; store.loadStudents()"
        />
        <q-btn
          v-if="selected.length"
          color="negative"
          flat
          icon="delete"
          :label="`Удалить (${selected.length})`"
          :disable="busy || !loaded"
          class="q-mr-sm"
          @click="confirmDeleteSelected"
        />
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          class="q-mr-sm"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn
          color="primary"
          icon="add"
          label="Добавить"
          :disable="busy || !loaded"
          @click="openAdd"
        />
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge :color="enrollmentColor(props.row.status)">
            {{ enrollmentLabel(props.row.status) }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            icon="visibility"
            aria-label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }"
          />
          <q-btn
            flat
            round
            dense
            color="primary"
            icon="edit"
            aria-label="Редактировать"
            :disable="busy || !loaded"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Удалить"
            :disable="busy || !loaded"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <div v-else-if="$q.screen.sm" class="row q-col-gutter-md" data-view="cards">
      <div v-if="loading" class="col-12 flex flex-center q-pa-md">
        <q-spinner color="primary" size="36px" />
      </div>
      <div v-else-if="!filteredStudents.length" class="col-12 text-grey">
        {{ loaded ? 'Студентов нет' : 'Данные не загружены' }}
      </div>
      <div
        v-for="s in filteredStudents"
        :key="s.id"
        class="col-12 col-sm-6"
      >
        <q-card flat bordered>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-subtitle1 text-weight-medium">{{ s.name }}</div>
              <q-badge
                :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'"
                :label="s.grade"
              />
            </div>
            <div class="text-caption text-grey q-mt-xs">
              {{ s.group || 'Без группы' }}
            </div>
            <q-badge class="q-mt-sm" :color="enrollmentColor(s.status)">
              {{ enrollmentLabel(s.status) }}
            </q-badge>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn
              flat
              dense
              icon="visibility"
              label="Подробнее"
              :to="{ name: 'student', params: { id: s.id } }"
            />
            <q-btn
              flat
              round
              dense
              color="primary"
              icon="edit"
              aria-label="Редактировать"
              :disable="busy || !loaded"
              @click="openEdit(s)"
            />
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete"
              aria-label="Удалить"
              :disable="busy || !loaded"
              @click="confirmDelete(s)"
            />
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <q-list v-else bordered separator data-view="compact-list">
      <q-item v-if="loading">
        <q-item-section class="items-center">
          <q-spinner color="primary" size="28px" />
        </q-item-section>
      </q-item>
      <q-item v-else-if="!filteredStudents.length">
        <q-item-section class="text-grey">
          {{ loaded ? 'Студентов нет' : 'Данные не загружены' }}
        </q-item-section>
      </q-item>
      <q-item
        v-for="s in filteredStudents"
        :key="s.id"
        clickable
        v-ripple
        :to="{ name: 'student', params: { id: s.id } }"
      >
        <q-item-section>
          <q-item-label>{{ s.name }}</q-item-label>
          <q-item-label caption>
            {{ s.group || 'Без группы' }} · {{ enrollmentLabel(s.status) }}
          </q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-badge
            :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'"
            :label="s.grade"
          />
        </q-item-section>
      </q-item>
    </q-list>

    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      :saving="saving"
      @save="onSave"
    />
  </q-page>
</template>
