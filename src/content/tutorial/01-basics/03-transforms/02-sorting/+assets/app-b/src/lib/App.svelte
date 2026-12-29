<script>
  import { Plot, BarY, RuleY, groupX } from 'svelteplot';
  import data from './penguins.csv';
</script>

<Plot>
  <BarY
    {...groupX(
      { data, x: 'species', fill: 'species' },
      { y: 'count' }
    )}
    sort={{ channel: '-y' }} />
  <RuleY y={0} />
</Plot>
