import { TableComponent, TablePreview, type TableProps } from '@sanity/table'
import { Card, Checkbox } from '@sanity/ui'
import { defineArrayMember, defineField, defineType, set, type ObjectInputProps, type PreviewProps } from 'sanity'

/** The @sanity/table grid, plus a "total row" switch that the plugin's own type has no field for. */
function TableInput(props: ObjectInputProps) {
  const value = props.value as { rows?: unknown[]; totalRow?: boolean } | undefined
  return (
    <div>
      <TableComponent {...(props as unknown as TableProps)} rowType="tableRow" />
      {!!value?.rows?.length && (
        <Card paddingTop={4}>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
            <Checkbox
              checked={value.totalRow === true}
              readOnly={props.readOnly}
              onChange={(e) => props.onChange(set(e.currentTarget.checked, ['totalRow']))}
            />
            Last row is a total (shown in bold)
          </label>
        </Card>
      )}
    </div>
  )
}

export const tableRow = defineType({
  name: 'tableRow',
  title: 'Table row',
  type: 'object',
  fields: [defineField({ name: 'cells', type: 'array', of: [defineArrayMember({ type: 'string' })] })],
})

export const table = defineType({
  name: 'table',
  title: 'Table',
  type: 'object',
  description: 'The first row is the header.',
  fields: [
    defineField({ name: 'rows', type: 'array', of: [defineArrayMember({ type: 'tableRow' })] }),
    defineField({ name: 'totalRow', title: 'Last row is a total', type: 'boolean' }),
  ],
  components: { input: TableInput, preview: TablePreview as React.ComponentType<PreviewProps> },
  preview: { select: { rows: 'rows' }, prepare: ({ rows }) => ({ title: 'Table', rows: rows ?? [] }) as { title: string } },
})
